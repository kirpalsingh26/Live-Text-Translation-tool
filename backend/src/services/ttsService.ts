import axios from "axios";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";

const ttsServerUrl = process.env.TTS_SERVER_URL ?? "http://localhost:8003";

export interface TTSResponse {
  audio_url: string;
  duration_ms: number;
  sample_rate?: number;
  format?: string;
  voice?: string;
  text_length?: number;
}

export interface VoiceInfo {
  id: string;
  speaker_id: string;
  name: string;
}

export interface TTSOptions {
  text: string;
  lang?: string;
  voice?: string;
  speed?: number;
  format?: "wav" | "mp3";
}

/**
 * Synthesize speech from text using Coqui TTS
 */
export async function synthesizeSpeech(
  text: string,
  lang: string = "en",
  voice: string = "default",
  speed: number = 1.0,
  format: "wav" | "mp3" = "wav"
): Promise<TTSResponse> {
  // Skip empty text
  if (!text.trim()) {
    return {
      audio_url: "",
      duration_ms: 0,
      format: format
    };
  }
  
  try {
    const response = await withRetry(
      async () =>
        axios.post<TTSResponse>(
          `${ttsServerUrl}/synthesize`,
          {
            text,
            lang,
            voice,
            speed: Math.max(0.5, Math.min(2.0, speed)),
            format
          },
          {
            timeout: 30_000 // Increased timeout for longer texts
          }
        ),
      {
        operation: "coqui_tts_synthesize",
        maxAttempts: 3,
        baseDelayMs: 300
      }
    );
    
    logger.info("tts_synthesis_complete", {
      duration_ms: response.data.duration_ms,
      text_length: text.length,
      voice: response.data.voice || voice,
      format: response.data.format || format
    });
    
    return response.data;
  } catch (error) {
    logger.warn("tts_fallback_used", {
      error: error instanceof Error ? error.message : "unknown"
    });

    // Generate fallback silence file
    const sessionId = randomUUID();
    const fileId = randomUUID();
    const dir = path.join("/tmp/audio", sessionId);
    await fs.mkdir(dir, { recursive: true });
    
    // Create minimal audio file
    const filename = `${fileId}.${format}`;
    await fs.writeFile(path.join(dir, filename), Buffer.from(""));

    return {
      audio_url: `/audio/${sessionId}/${filename}`,
      duration_ms: Math.max(500, Math.round(text.length * 70 / Math.max(speed, 0.5))),
      format
    };
  }
}

/**
 * Synthesize speech with full options
 */
export async function synthesize(options: TTSOptions): Promise<TTSResponse> {
  return synthesizeSpeech(
    options.text,
    options.lang || "en",
    options.voice || "default",
    options.speed || 1.0,
    options.format || "wav"
  );
}

/**
 * Get audio stream directly (for real-time playback)
 */
export async function synthesizeStream(
  text: string,
  lang: string = "en",
  voice: string = "default",
  speed: number = 1.0,
  format: "wav" | "mp3" = "wav"
): Promise<Buffer> {
  try {
    const response = await axios.post(
      `${ttsServerUrl}/synthesize/stream`,
      {
        text,
        lang,
        voice,
        speed: Math.max(0.5, Math.min(2.0, speed)),
        format
      },
      {
        timeout: 30_000,
        responseType: "arraybuffer"
      }
    );
    
    return Buffer.from(response.data);
  } catch (error) {
    logger.error("tts_stream_failed", {
      error: error instanceof Error ? error.message : "unknown"
    });
    throw error;
  }
}

/**
 * Get list of available voices
 */
export async function getVoices(): Promise<{ voices: VoiceInfo[]; default: string }> {
  try {
    const response = await axios.get(`${ttsServerUrl}/voices`, {
      timeout: 10_000
    });
    return response.data;
  } catch (error) {
    logger.warn("failed_to_fetch_voices", {
      error: error instanceof Error ? error.message : "unknown"
    });
    
    // Return default voices
    return {
      voices: [
        { id: "default", speaker_id: "p225", name: "Default" },
        { id: "male_1", speaker_id: "p226", name: "Male 1" },
        { id: "female_1", speaker_id: "p225", name: "Female 1" }
      ],
      default: "default"
    };
  }
}

/**
 * Check TTS service health
 */
export async function checkHealth(): Promise<{ status: string; mode: string; model: string }> {
  try {
    const response = await axios.get(`${ttsServerUrl}/health`, {
      timeout: 5000
    });
    return response.data;
  } catch {
    return { status: "unavailable", mode: "none", model: "none" };
  }
}

