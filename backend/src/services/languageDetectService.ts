import axios from "axios";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";

const whisperUrl = process.env.WHISPER_SERVER_URL ?? "http://localhost:8001";

export async function detectLanguage(text: string): Promise<{ language: string; confidence: number }> {
  if (/\p{Script=Gurmukhi}/u.test(text)) {
    return { language: "pa", confidence: 0.99 };
  }
  if (/\p{Script=Devanagari}/u.test(text)) {
    return { language: "hi", confidence: 0.97 };
  }
  if (/\p{Script=Arabic}/u.test(text)) {
    return { language: "ur", confidence: 0.9 };
  }

  try {
    const response = await withRetry(
      async () =>
        axios.post<{ detected_lang: string; confidence: number }>(
          `${whisperUrl}/detect`,
          { text },
          {
            timeout: 8_000
          }
        ),
      {
        operation: "language_detect",
        maxAttempts: 2,
        baseDelayMs: 200
      }
    );
    return { language: response.data.detected_lang, confidence: response.data.confidence };
  } catch (error) {
    logger.warn("language_detect_fallback_used", {
      error: error instanceof Error ? error.message : "unknown"
    });
    return { language: "en", confidence: 0.5 };
  }
}
