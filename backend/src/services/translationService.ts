import axios from "axios";
import { detectLanguage } from "./languageDetectService.js";
import { buildTranslationCacheKey } from "../utils/hash.js";
import { getCache, setCache } from "./cacheService.js";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";

export interface TranslationResult {
  translation: string;
  src_detected: string;
  src_confidence: number;
  translation_confidence: number;
  model: string;
  latency_ms: number;
  cached: boolean;
  processing_time_ms?: number;
}

export interface BatchTranslationResult {
  results: TranslationResult[];
  total_latency_ms: number;
}

const mbartServerUrl = process.env.MBART_SERVER_URL ?? "http://localhost:8002";

/**
 * Free fallback translation using MyMemory API
 */
async function translateWithMyMemory(text: string, src: string, tgt: string): Promise<string> {
  const langPair = `${src === "auto" ? "en" : src}|${tgt}`;
  const response = await axios.get("https://api.mymemory.translated.net/get", {
    params: {
      q: text,
      langpair: langPair
    },
    timeout: 10_000
  });
  
  if (response.data?.responseData?.translatedText) {
    return response.data.responseData.translatedText;
  }
  throw new Error("MyMemory translation failed");
}

/**
 * Translate text using LibreTranslate service
 */
export async function translate(payload: { text: string; src: string; tgt: string }): Promise<TranslationResult> {
  const start = Date.now();
  
  // Skip empty text
  if (!payload.text.trim()) {
    return {
      translation: "",
      src_detected: payload.src,
      src_confidence: 1,
      translation_confidence: 1,
      model: "none",
      latency_ms: 0,
      cached: false
    };
  }
  
  const cacheKey = buildTranslationCacheKey(payload.src, payload.tgt, payload.text);
  const cached = await getCache<TranslationResult>(cacheKey);
  if (cached) {
    logger.debug("translation_cache_hit", { key: cacheKey.substring(0, 16) });
    return { ...cached, cached: true };
  }

  const detected = payload.src === "auto" 
    ? await detectLanguage(payload.text) 
    : { language: payload.src, confidence: 1 };

  let result: TranslationResult;
  try {
    const response = await withRetry(
      async () =>
        axios.post<{ 
          translation: string; 
          confidence: number; 
          model: string;
          detected_source?: string;
          processing_time_ms?: number;
        }>(
          `${mbartServerUrl}/translate`,
          {
            text: payload.text,
            src: detected.language,
            tgt: payload.tgt
          },
          {
            timeout: 15_000 // Increased timeout
          }
        ),
      {
        operation: "translate_via_libretranslate_service",
        maxAttempts: 3,
        baseDelayMs: 250
      }
    );

    result = {
      translation: response.data.translation,
      src_detected: response.data.detected_source || detected.language,
      src_confidence: detected.confidence,
      translation_confidence: response.data.confidence,
      model: response.data.model || "libretranslate",
      latency_ms: Date.now() - start,
      cached: false,
      processing_time_ms: response.data.processing_time_ms
    };
    
    logger.info("translation_complete", {
      src: result.src_detected,
      tgt: payload.tgt,
      model: result.model,
      latency_ms: result.latency_ms
    });
    
  } catch (error) {
    logger.warn("translation_primary_failed", {
      error: error instanceof Error ? error.message : "unknown"
    });
    
    // Try MyMemory API as fallback
    try {
      const myMemoryTranslation = await translateWithMyMemory(
        payload.text,
        detected.language,
        payload.tgt
      );
      
      result = {
        translation: myMemoryTranslation,
        src_detected: detected.language,
        src_confidence: detected.confidence,
        translation_confidence: 0.85,
        model: "mymemory-fallback",
        latency_ms: Date.now() - start,
        cached: false
      };
      
      logger.info("translation_fallback_success", {
        src: detected.language,
        tgt: payload.tgt,
        model: "mymemory"
      });
      
    } catch (fallbackError) {
      logger.warn("translation_all_failed", {
        error: fallbackError instanceof Error ? fallbackError.message : "unknown"
      });
      
      // Last resort: return original text
      result = {
        translation: payload.text,
        src_detected: detected.language,
        src_confidence: detected.confidence,
        translation_confidence: 0.5,
        model: "fallback-passthrough",
        latency_ms: Date.now() - start,
        cached: false
      };
    }
  }

  // Cache successful translations
  if (result.translation_confidence > 0.7) {
    await setCache(cacheKey, result, 3600);
  }
  
  return result;
}

/**
 * Translate multiple texts in batch
 */
export async function translateBatch(
  texts: Array<{ text: string; src: string; tgt: string }>
): Promise<BatchTranslationResult> {
  const start = Date.now();
  
  // Process in parallel with concurrency limit
  const results: TranslationResult[] = [];
  const batchSize = 5;
  
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(payload => translate(payload))
    );
    results.push(...batchResults);
  }
  
  return {
    results,
    total_latency_ms: Date.now() - start
  };
}

/**
 * Get list of supported languages
 */
export async function getSupportedLanguages(): Promise<Array<{ code: string; name: string }>> {
  try {
    const response = await axios.get(`${mbartServerUrl}/languages`, {
      timeout: 10_000
    });
    return response.data;
  } catch (error) {
    logger.warn("failed_to_fetch_languages", {
      error: error instanceof Error ? error.message : "unknown"
    });
    
    // Return default supported languages
    return [
      { code: "en", name: "English" },
      { code: "hi", name: "Hindi" },
      { code: "pa", name: "Punjabi" },
      { code: "es", name: "Spanish" },
      { code: "fr", name: "French" },
      { code: "de", name: "German" },
      { code: "zh", name: "Chinese" },
      { code: "ja", name: "Japanese" },
      { code: "ko", name: "Korean" },
      { code: "ar", name: "Arabic" },
      { code: "ru", name: "Russian" },
      { code: "pt", name: "Portuguese" }
    ];
  }
}

/**
 * Check translation service health
 */
export async function checkHealth(): Promise<{ status: string; provider: string }> {
  try {
    const response = await axios.get(`${mbartServerUrl}/health`, {
      timeout: 5000
    });
    return response.data;
  } catch {
    return { status: "unavailable", provider: "libretranslate" };
  }
}

