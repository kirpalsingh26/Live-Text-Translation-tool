import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { UserModel } from "../models/User.js";
import { logger } from "../utils/logger.js";

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const authRouter = Router();

authRouter.post("/auth/login", async (req, res) => {
  try {
    const body = authSchema.parse(req.body);
    const user = await UserModel.findOne({ email: body.email }).lean();
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const secret = process.env.JWT_SECRET ?? "insecure-default";
    const signOptions: jwt.SignOptions = {
      expiresIn: (process.env.JWT_EXPIRY ?? "7d") as jwt.SignOptions["expiresIn"]
    };
    const token = jwt.sign({ id: String(user._id), email: user.email }, secret, signOptions);
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ ok: true, token });
  } catch (error) {
    logger.error("auth_route_error", { error: error instanceof Error ? error.message : "unknown" });
    res.status(400).json({ error: "Invalid auth request" });
  }
});
