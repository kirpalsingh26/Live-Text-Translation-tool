import cron from "node-cron";
import fs from "fs/promises";
import path from "path";
import { logger } from "./logger.js";

const TMP_AUDIO_DIR = "/tmp/audio";
const ONE_HOUR_MS = 60 * 60 * 1000;

export function scheduleAudioCleanup(): void {
  cron.schedule("*/10 * * * *", async () => {
    try {
      await fs.mkdir(TMP_AUDIO_DIR, { recursive: true });
      const sessions = await fs.readdir(TMP_AUDIO_DIR);
      for (const session of sessions) {
        const sessionPath = path.join(TMP_AUDIO_DIR, session);
        const files = await fs.readdir(sessionPath);
        for (const file of files) {
          const filePath = path.join(sessionPath, file);
          const stat = await fs.stat(filePath);
          if (Date.now() - stat.mtimeMs > ONE_HOUR_MS) {
            await fs.unlink(filePath);
          }
        }
      }
    } catch (error) {
      logger.error("audio_cleanup_failed", { error: error instanceof Error ? error.message : "unknown" });
    }
  });
}
