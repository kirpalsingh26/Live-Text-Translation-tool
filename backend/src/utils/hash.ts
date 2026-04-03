import { createHash } from "crypto";

export function buildTranslationCacheKey(src: string, tgt: string, text: string): string {
  return createHash("sha256").update(`${src}:${tgt}:${text}`).digest("hex");
}
