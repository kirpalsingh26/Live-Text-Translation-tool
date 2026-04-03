import { Router } from "express";
import { z } from "zod";
import { upload } from "../middleware/upload.js";
import { transcribeAudio } from "../services/whisperService.js";
import { logger } from "../utils/logger.js";

const bodySchema = z.object({
  src: z.string().min(2).max(8),
  session_id: z.string().uuid()
});

export const sttRouter = Router();

sttRouter.post("/stt", upload.single("audio"), async (req, res) => {
  try {
    const body = bodySchema.parse(req.body);
    if (!req.file) {
      res.status(400).json({ error: "Audio file missing" });
      return;
    }

    const result = await transcribeAudio(req.file.buffer, req.file.originalname, body.src);
    res.json(result);
  } catch (error) {
    logger.error("stt_route_error", { error: error instanceof Error ? error.message : "unknown" });
    res.status(400).json({ error: "Invalid STT request" });
  }
});
