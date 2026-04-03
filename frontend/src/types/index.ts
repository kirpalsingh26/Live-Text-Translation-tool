export type SupportedLanguage =
  | "auto"
  | "en"
  | "hi"
  | "pa"
  | "bn"
  | "ta"
  | "te"
  | "mr"
  | "gu"
  | "ur"
  | "fr"
  | "de"
  | "es"
  | "ar"
  | "zh"
  | "ja"
  | "ko"
  | "ru"
  | "pt"
  | "it"
  | "nl"
  | "tr"
  | "pl";

export interface TranslateRequest {
  text: string;
  src: SupportedLanguage;
  tgt: Exclude<SupportedLanguage, "auto">;
  session_id: string;
}

export interface TranslateResponse {
  translation: string;
  src_detected: string;
  src_confidence: number;
  translation_confidence: number;
  model: string;
  latency_ms: number;
  cached: boolean;
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  src: SupportedLanguage;
  tgt: Exclude<SupportedLanguage, "auto">;
  timestamp: number;
}
