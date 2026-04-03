import { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger.js";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  logger.error("unhandled_error", {
    error: error instanceof Error ? error.message : "unknown"
  });
  res.status(500).json({ error: "Internal server error" });
}
