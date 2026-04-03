import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const downloadRouter = Router();

downloadRouter.get("/download/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const signedUrl = `https://example-s3-url/${id}?expires=15m`;
  res.redirect(302, signedUrl);
});
