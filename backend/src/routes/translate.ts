import { Router } from "express";
import { z } from "zod";
import { translate } from "../services/translationService.js";
import { logger } from "../utils/logger.js";

const requestSchema = z.object({
  text: z.string().min(1).max(5000),
  src: z.string().min(2).max(8),
  tgt: z.string().min(2).max(8),
  session_id: z.string().uuid()
});

export const translateRouter = Router();

translateRouter.post("/translate", async (req, res) => {
  try {
    const payload = requestSchema.parse(req.body);
    const result = await translate({ text: payload.text, src: payload.src, tgt: payload.tgt });
    res.json(result);
  } catch (error) {
    logger.error("translate_route_error", { error: error instanceof Error ? error.message : "unknown" });
    res.status(400).json({ error: "Invalid translate request" });
  }
});
