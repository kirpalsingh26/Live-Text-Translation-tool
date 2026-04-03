import Redis from "ioredis";
import { logger } from "../utils/logger.js";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
const redis = new Redis(redisUrl, {
  lazyConnect: false,
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
  retryStrategy: () => null
});

redis.on("error", (error) => {
  logger.warn("redis_connection_error", {
    error: error instanceof Error ? error.message : "unknown"
  });
});

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const value = await redis.get(key);
    if (!value) return null;
    return JSON.parse(value) as T;
  } catch (error) {
    logger.warn("redis_get_fallback", {
      error: error instanceof Error ? error.message : "unknown"
    });
    return null;
  }
}

export async function setCache(key: string, data: unknown, ttlSeconds = 3600): Promise<void> {
  try {
    await redis.set(key, JSON.stringify(data), "EX", ttlSeconds);
  } catch (error) {
    logger.warn("redis_set_fallback", {
      error: error instanceof Error ? error.message : "unknown"
    });
  }
}
