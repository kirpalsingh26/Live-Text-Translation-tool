import rateLimit from "express-rate-limit";

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const unauthMax = Number(process.env.RATE_LIMIT_MAX_UNAUTH ?? 100);
const authMax = Number(process.env.RATE_LIMIT_MAX_AUTH ?? 500);

export const apiRateLimit = rateLimit({
  windowMs,
  max: (req) => {
    const authHeader = req.headers.authorization;
    const cookieToken = req.headers.cookie?.includes("token=");
    const hasAuth = Boolean((authHeader && authHeader.startsWith("Bearer ")) || cookieToken);
    return hasAuth ? authMax : unauthMax;
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please retry shortly." }
});
