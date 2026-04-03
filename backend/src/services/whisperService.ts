import axios from "axios";
import FormData from "form-data";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";

const whisperServerUrl = process.env.WHISPER_SERVER_URL ?? "http://localhost:8001";

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  confidence: number;
}

export interface STTResult {
  transcript: string;
  detected_lang: string;
  confidence: number;
  duration_ms: number;
  words: WordTimestamp[];
  processing_time_ms?: number;
  model?: string;
}

export interface DetectResult {
  language: string;
  confidence: number;
  alternatives: Array<{ language: string; confidence: number }>;
}

/**
 * Detect language from audio without full transcription
 */
export async function detectLanguage(fileBuffer: Buffer, fileName: string): Promise<DetectResult> {
  const form = new FormData();
  form.append("audio", fileBuffer, fileName);

  try {
    const response = await withRetry(
      async () =>
        axios.post<DetectResult>(`${whisperServerUrl}/detect`, form, {
          headers: form.getHeaders(),
          timeout: 15_000
        }),
      {
        operation: "whisper_detect",
        maxAttempts: 2,
        baseDelayMs: 200
      }
    );

    return response.data;
  } catch (error) {
    logger.warn("language_detection_failed", {
      error: error instanceof Error ? error.message : "unknown"
    });

    return {
      language: "en",
      confidence: 0.5,
      alternatives: []
    };
  }
}

/**
 * Transcribe audio using Whisper service
 */
export async function transcribeAudio(
  fileBuffer: Buffer,
  fileName: string,
  src: string,
  options: {
    wordTimestamps?: boolean;
    initialPrompt?: string;
  } = {}
): Promise<STTResult> {
  const form = new FormData();
  form.append("audio", fileBuffer, fileName);
  form.append("src", src);
  
  if (options.wordTimestamps !== false) {
    form.append("word_timestamps", "true");
  }
  
  if (options.initialPrompt) {
    form.append("initial_prompt", options.initialPrompt);
  }

  try {
    const response = await withRetry(
      async () =>
        axios.post<STTResult>(`${whisperServerUrl}/transcribe`, form, {
          headers: form.getHeaders(),
          timeout: 30_000 // Increased timeout for longer audio
        }),
      {
        operation: "whisper_transcribe",
        maxAttempts: 3,
        baseDelayMs: 300
      }
    );

    logger.info("transcription_complete", {
      duration_ms: response.data.duration_ms,
      processing_time_ms: response.data.processing_time_ms,
      detected_lang: response.data.detected_lang,
      confidence: response.data.confidence
    });

    return response.data;
  } catch (error) {
    logger.warn("stt_fallback_used", {
      error: error instanceof Error ? error.message : "unknown"
    });

    return {
      transcript: "Audio received. Whisper service currently unavailable.",
      detected_lang: src === "auto" ? "en" : src,
      confidence: 0.5,
      duration_ms: 0,
      words: []
    };
  }
}

/**
 * Stream transcription results (for real-time feedback)
 */
export async function* streamTranscription(
  fileBuffer: Buffer,
  fileName: string,
  src: string
): AsyncGenerator<Partial<STTResult>, void, unknown> {
  const form = new FormData();
  form.append("audio", fileBuffer, fileName);
  form.append("src", src);

  try {
    const response = await axios.post(`${whisperServerUrl}/transcribe/stream`, form, {
      headers: form.getHeaders(),
      timeout: 60_000,
      responseType: "stream"
    });

    const stream = response.data;
    let buffer = "";

    for await (const chunk of stream) {
      buffer += chunk.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") {
            return;
          }
          try {
            yield JSON.parse(data);
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
  } catch (error) {
    logger.error("stream_transcription_failed", {
      error: error instanceof Error ? error.message : "unknown"
    });
    throw error;
  }
}

/**
 * Check Whisper service health
 */
export async function checkHealth(): Promise<{ status: string; model: string }> {
  try {
    const response = await axios.get(`${whisperServerUrl}/health`, {
      timeout: 5000
    });
    return response.data;
  } catch {
    return { status: "unavailable", model: "none" };
  }
}
