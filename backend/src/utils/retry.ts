import { logger } from "./logger.js";

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  operation: string;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRetry<T>(task: () => Promise<T>, options: RetryOptions): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (attempt >= options.maxAttempts) break;

      const delayMs = options.baseDelayMs * 2 ** (attempt - 1);
      logger.warn("retrying_operation", {
        operation: options.operation,
        attempt,
        next_delay_ms: delayMs,
        error: error instanceof Error ? error.message : "unknown"
      });
      await wait(delayMs);
    }
  }

  throw lastError;
}
