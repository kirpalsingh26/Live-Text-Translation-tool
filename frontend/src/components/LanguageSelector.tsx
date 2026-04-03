import { motion } from "framer-motion";
import type { SupportedLanguage } from "../types";
import { HiChevronDown } from "react-icons/hi";

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (value: SupportedLanguage) => void;
  allowAuto?: boolean;
}

const languageOptions: Array<{ code: SupportedLanguage; label: string; flag: string }> = [
  { code: "auto", label: "Detect language", flag: "🔍" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "hi", label: "Hindi", flag: "🇮🇳" },
  { code: "pa", label: "Punjabi", flag: "🇮🇳" },
  { code: "bn", label: "Bengali", flag: "🇧🇩" },
  { code: "ta", label: "Tamil", flag: "🇮🇳" },
  { code: "te", label: "Telugu", flag: "🇮🇳" },
  { code: "mr", label: "Marathi", flag: "🇮🇳" },
  { code: "gu", label: "Gujarati", flag: "🇮🇳" },
  { code: "ur", label: "Urdu", flag: "🇵🇰" },
  { code: "fr", label: "French", flag: "🇫🇷" },
  { code: "de", label: "German", flag: "🇩🇪" },
  { code: "es", label: "Spanish", flag: "🇪🇸" },
  { code: "ar", label: "Arabic", flag: "🇸🇦" },
  { code: "zh", label: "Mandarin", flag: "🇨🇳" },
  { code: "ja", label: "Japanese", flag: "🇯🇵" },
  { code: "ko", label: "Korean", flag: "🇰🇷" },
  { code: "ru", label: "Russian", flag: "🇷🇺" },
  { code: "pt", label: "Portuguese", flag: "🇵🇹" },
  { code: "it", label: "Italian", flag: "🇮🇹" },
  { code: "nl", label: "Dutch", flag: "🇳🇱" },
  { code: "tr", label: "Turkish", flag: "🇹🇷" },
  { code: "pl", label: "Polish", flag: "🇵🇱" }
];

export function LanguageSelector({ value, onChange, allowAuto = false }: LanguageSelectorProps): JSX.Element {
  const currentLang = languageOptions.find(opt => opt.code === value);
  
  return (
    <motion.div
      className="relative"
      whileHover={{ scale: 1.01 }}
    >
      <select
        className="w-full appearance-none rounded-xl border border-glass-border bg-glass px-4 py-3 pr-10 text-sm font-medium outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/20 backdrop-blur-sm cursor-pointer"
        value={value}
        onChange={(event) => onChange(event.target.value as SupportedLanguage)}
        style={{
          background: "var(--glass)",
        }}
      >
        {languageOptions
          .filter((option) => allowAuto || option.code !== "auto")
          .map((option) => (
            <option key={option.code} value={option.code}>
              {option.flag} {option.label}
            </option>
          ))}
      </select>
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted">
        <HiChevronDown className="w-4 h-4" />
      </div>
    </motion.div>
  );
}
