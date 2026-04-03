import { Schema, model } from "mongoose";

interface TranslationLogDocument {
  sessionId: string;
  src: string;
  tgt: string;
  sourceText: string;
  translatedText: string;
  confidence: number;
}

const translationLogSchema = new Schema<TranslationLogDocument>(
  {
    sessionId: { type: String, required: true },
    src: { type: String, required: true },
    tgt: { type: String, required: true },
    sourceText: { type: String, required: true },
    translatedText: { type: String, required: true },
    confidence: { type: Number, required: true }
  },
  { timestamps: true }
);

export const TranslationLogModel = model<TranslationLogDocument>("TranslationLog", translationLogSchema);
