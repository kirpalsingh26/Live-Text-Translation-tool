import { Router } from "express";
import { z } from "zod";
import { detectLanguage } from "../services/languageDetectService.js";
import { logger } from "../utils/logger.js";

const detectSchema = z.object({
  text: z.string().min(1).max(5000)
});

export const detectRouter = Router();

detectRouter.post("/detect", async (req, res) => {
  try {
    const body = detectSchema.parse(req.body);
    const result = await detectLanguage(body.text);
    res.json({ detected_lang: result.language, confidence: result.confidence });
  } catch (error) {
    logger.error("detect_route_error", { error: error instanceof Error ? error.message : "unknown" });
    res.status(400).json({ error: "Invalid detect request" });
  }
});
