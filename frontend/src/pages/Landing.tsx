import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { HiLightningBolt, HiCursorClick, HiGlobeAlt, HiSparkles, HiMicrophone, HiChip, HiVolumeUp, HiLink, HiShieldCheck, HiPencil, HiTranslate, HiPlay, HiUsers, HiStar, HiSwitchHorizontal } from "react-icons/hi";

function FloatingCard3D({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ 
        y: -4, 
        boxShadow: "0 20px 40px -15px rgba(139, 92, 246, 0.25)"
      }}
      className={`glass-card holographic rounded-2xl ${className}`}
      style={{ transition: "box-shadow 0.3s ease, transform 0.3s ease" }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedText({ text }: { text: string }): JSX.Element {
  return (
    <span className="inline-flex overflow-hidden">
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: i * 0.02, duration: 0.3, ease: "easeOut" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

function TypingText({ text, onComplete }: { text: string; onComplete?: () => void }): JSX.Element {
  const [displayedText, setDisplayedText] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    setDisplayedText("");
    let index = 0;
    const typingInterval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(typingInterval);
        onComplete?.();
      }
    }, 80);

    return () => clearInterval(typingInterval);
  }, [text, onComplete]);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setCursorVisible(v => !v);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <span>
      {displayedText}
      <span className={`inline-block w-[3px] h-[1em] ml-1 align-middle bg-current transition-opacity duration-100 ${cursorVisible ? 'opacity-100' : 'opacity-0'}`} />
    </span>
  );
}

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
  { code: "pa", name: "Punjabi", flag: "🇮🇳" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "pt", name: "Portuguese", flag: "🇧🇷" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "bn", name: "Bengali", flag: "🇧🇩" },
  { code: "ta", name: "Tamil", flag: "🇮🇳" },
  { code: "te", name: "Telugu", flag: "🇮🇳" },
  { code: "mr", name: "Marathi", flag: "🇮🇳" },
  { code: "gu", name: "Gujarati", flag: "🇮🇳" },
  { code: "ur", name: "Urdu", flag: "🇵🇰" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "nl", name: "Dutch", flag: "🇳🇱" },
  { code: "pl", name: "Polish", flag: "🇵🇱" },
];

export function Landing(): JSX.Element {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };

  const samples = useMemo(
    () => [
      { srcLang: "Hindi", tgtLang: "English", sourceText: "भारत एक महान देश है।", translatedText: "India is a great country.", detected: "Hindi", confidence: 99.6, latency: 47 },
      { srcLang: "Punjabi", tgtLang: "French", sourceText: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?", translatedText: "Bonjour, comment allez-vous ?", detected: "Punjabi", confidence: 99.2, latency: 58 },
      { srcLang: "English", tgtLang: "Arabic", sourceText: "Welcome to real-time translation.", translatedText: "مرحبًا بك في الترجمة الفورية.", detected: "English", confidence: 98.8, latency: 64 },
      { srcLang: "Tamil", tgtLang: "German", sourceText: "இது ஒரு சக்திவாய்ந்த மொழிபெயர்ப்பு அமைப்பு.", translatedText: "Dies ist ein leistungsstarkes Übersetzungssystem.", detected: "Tamil", confidence: 98.9, latency: 62 }
    ],
    []
  );

  const [sampleIndex, setSampleIndex] = useState(0);
  const [typedTranslation, setTypedTranslation] = useState("");
  const currentSample = samples[sampleIndex];

  useEffect(() => {
    const cycleId = window.setInterval(() => setSampleIndex((prev) => (prev + 1) % samples.length), 4500);
    return () => window.clearInterval(cycleId);
  }, [samples]);

  useEffect(() => {
    const fullText = currentSample.translatedText;
    setTypedTranslation("");
    let cursor = 0;
    const typingId = window.setInterval(() => {
      cursor += 1;
      setTypedTranslation(fullText.slice(0, cursor));
      if (cursor >= fullText.length) window.clearInterval(typingId);
    }, 30);
    return () => window.clearInterval(typingId);
  }, [currentSample]);

  const stats = [
    { value: "47", unit: "ms", label: "Latency", icon: <HiLightningBolt className="w-8 h-8" /> },
    { value: "99.7", unit: "%", label: "Accuracy", icon: <HiCursorClick className="w-8 h-8" /> },
    { value: "95", unit: "+", label: "Languages", icon: <HiGlobeAlt className="w-8 h-8" /> },
    { value: "∞", unit: "", label: "Free Usage", icon: <HiSparkles className="w-8 h-8" /> }
  ];

  const features = [
    { icon: <HiMicrophone className="w-6 h-6" />, title: "Voice to Text", desc: "Whisper Large v3 with precise transcription for Hindi, Punjabi, and 90+ languages.", gradient: "from-pink-500 to-rose-500" },
    { icon: <HiChip className="w-6 h-6" />, title: "Neural Translation", desc: "mBART-50 + GPT-4 fallback delivers context-aware, grammatically perfect output.", gradient: "from-violet-500 to-purple-500" },
    { icon: <HiVolumeUp className="w-6 h-6" />, title: "Text to Speech", desc: "Natural voice synthesis with emotional tones. Download protected by authentication.", gradient: "from-cyan-500 to-blue-500" },
    { icon: <HiLightningBolt className="w-6 h-6" />, title: "Real-time Streaming", desc: "WebSocket pipeline streams translations token-by-token as you type or speak.", gradient: "from-amber-500 to-orange-500" },
    { icon: <HiLink className="w-6 h-6" />, title: "Context Memory", desc: "Session context maintains coherence across multi-sentence conversations.", gradient: "from-emerald-500 to-green-500" },
    { icon: <HiShieldCheck className="w-6 h-6" />, title: "Privacy First", desc: "No signup required. Your data is never stored. Translate freely and securely.", gradient: "from-red-500 to-pink-500" }
  ];

  const multilingualWords = useMemo(() => ["Hello", "नमस्ते", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "Bonjour", "こんにちは", "مرحبا", "你好", "Hola"], []);
  const [wordIndex, setWordIndex] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  const handleTypingComplete = useCallback(() => {
    setIsTypingComplete(true);
    setTimeout(() => {
      setIsTypingComplete(false);
      setWordIndex(i => (i + 1) % multilingualWords.length);
    }, 1500);
  }, [multilingualWords.length]);

  return (
    <section className="space-y-20 pb-20">
      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex items-center justify-center py-20 overflow-hidden">
        {/* Animated background grid */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(139, 92, 246, 0.15) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Floating elements - more variety */}
        <motion.div
          className="absolute top-20 left-10 h-20 w-20 rounded-2xl bg-gradient-to-br from-accent/30 to-accent2/30 backdrop-blur-sm"
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-32 right-20 h-16 w-16 rounded-full bg-gradient-to-br from-accent2/30 to-accent3/30 backdrop-blur-sm"
          animate={{ y: [0, 20, 0], x: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-40 right-32 h-12 w-12 rotate-45 bg-gradient-to-br from-accent3/30 to-accent/30 backdrop-blur-sm"
          animate={{ rotate: [45, 90, 45], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        {/* New floating elements */}
        <motion.div
          className="absolute top-32 left-[20%] h-8 w-8 rounded-full bg-gradient-to-br from-emerald-400/40 to-cyan-400/40 backdrop-blur-sm"
          animate={{ y: [0, -15, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
        />
        <motion.div
          className="absolute bottom-40 left-[15%] h-14 w-14 rounded-xl bg-gradient-to-br from-pink-400/30 to-rose-400/30 backdrop-blur-sm"
          animate={{ y: [0, 25, 0], rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-[60%] right-[10%] h-10 w-10 rounded-lg bg-gradient-to-br from-amber-400/30 to-orange-400/30 backdrop-blur-sm"
          animate={{ x: [0, 15, 0], y: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
        />
        <motion.div
          className="absolute top-[25%] right-[15%] h-6 w-6 rounded-full bg-gradient-to-br from-blue-400/40 to-indigo-400/40"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Glowing orbs in background */}
        <div className="absolute top-[20%] left-[30%] w-64 h-64 bg-accent/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[20%] right-[25%] w-80 h-80 bg-accent2/15 rounded-full blur-[120px]" />
        <div className="absolute top-[50%] left-[10%] w-48 h-48 bg-accent3/10 rounded-full blur-[80px]" />

        <div className="relative text-center max-w-6xl mx-auto px-4">
          {/* Top badges row */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-3 mb-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2">
              <motion.span
                className="h-2 w-2 rounded-full bg-emerald-400"
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span className="text-sm font-medium text-muted">Live & Real-time</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2">
              <HiGlobeAlt className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-muted">95+ Languages</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2">
              <HiShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-muted">Privacy First</span>
            </div>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.1] mb-6"
          >
            <AnimatedText text="Translate any language." />
            <br />
            <span className="gradient-text">
              <TypingText 
                key={wordIndex} 
                text={multilingualWords[wordIndex]} 
                onComplete={handleTypingComplete}
              />
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl md:text-2xl text-muted max-w-3xl mx-auto mb-8 leading-relaxed"
          >
            Real-time AI translation powered by neural networks. Speak, type, and listen in any language with unprecedented accuracy.
          </motion.p>

          {/* Quick stats inline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-6 mb-10"
          >
            <div className="flex items-center gap-2 text-sm">
              <HiLightningBolt className="w-5 h-5 text-amber-400" />
              <span className="text-muted"><strong className="text-text">47ms</strong> latency</span>
            </div>
            <div className="h-4 w-px bg-glass-border" />
            <div className="flex items-center gap-2 text-sm">
              <HiCursorClick className="w-5 h-5 text-emerald-400" />
              <span className="text-muted"><strong className="text-text">99.7%</strong> accuracy</span>
            </div>
            <div className="h-4 w-px bg-glass-border" />
            <div className="flex items-center gap-2 text-sm">
              <HiUsers className="w-5 h-5 text-accent" />
              <span className="text-muted"><strong className="text-text">10K+</strong> users</span>
            </div>
            <div className="h-4 w-px bg-glass-border" />
            <div className="flex items-center gap-2 text-sm">
              <HiStar className="w-5 h-5 text-yellow-400" />
              <span className="text-muted"><strong className="text-text">4.9</strong> rating</span>
            </div>
          </motion.div>

          {/* Language Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.58 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-8"
          >
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
              {/* Source Language */}
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted font-medium">Speaking</label>
                <select
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="bg-surface border border-glass-border rounded-xl px-4 py-2.5 text-text font-medium cursor-pointer hover:border-accent/50 transition-colors focus:outline-none focus:border-accent min-w-[140px]"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <motion.button
                onClick={swapLanguages}
                className="p-3 rounded-xl bg-surface/50 hover:bg-accent/20 transition-colors border border-glass-border hover:border-accent/50 mt-4"
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
                title="Swap languages"
              >
                <HiSwitchHorizontal className="w-5 h-5 text-accent" />
              </motion.button>

              {/* Target Language */}
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted font-medium">Translate to</label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="bg-surface border border-glass-border rounded-xl px-4 py-2.5 text-text font-medium cursor-pointer hover:border-accent/50 transition-colors focus:outline-none focus:border-accent min-w-[140px]"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-12"
          >
            <Link to={`/text?src=${sourceLang}&tgt=${targetLang}`}>
              <motion.button
                className="glow-button group relative overflow-hidden rounded-2xl px-8 py-4 text-lg font-semibold text-white"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <HiSparkles className="w-5 h-5" /> Start Translating
                  <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    →
                  </motion.span>
                </span>
              </motion.button>
            </Link>
            <Link to={`/voice?src=${sourceLang}&tgt=${targetLang}`}>
              <motion.button
                className="glass-card rounded-2xl px-8 py-4 text-lg font-semibold transition-all hover:bg-surface flex items-center gap-2"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <HiMicrophone className="w-5 h-5" /> Voice Translate
              </motion.button>
            </Link>
            <motion.button
              className="glass-card rounded-2xl px-6 py-4 text-lg font-semibold transition-all hover:bg-surface flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <HiPlay className="w-5 h-5" /> Watch Demo
            </motion.button>
          </motion.div>

          {/* Language showcase ribbon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="relative"
          >
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {["Hindi", "Punjabi", "English", "French", "Spanish", "Arabic", "Chinese", "Japanese"].map((lang, i) => (
                <motion.span
                  key={lang}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + i * 0.05 }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-surface/50 text-muted border border-glass-border hover:border-accent/50 hover:text-accent transition-colors cursor-default"
                >
                  {lang}
                </motion.span>
              ))}
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 }}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-accent/20 text-accent border border-accent/30"
              >
                +87 more
              </motion.span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Live Demo Card */}
      <FloatingCard3D className="overflow-hidden" delay={0.1}>
        {/* Terminal Header */}
        <div className="flex items-center gap-3 border-b border-glass-border bg-surface/50 px-6 py-4">
          <div className="flex gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="h-3 w-3 rounded-full bg-green-500" />
          </div>
          <span className="text-sm text-muted font-mono">Translation Engine — Live Demo</span>
          <motion.span
            className="ml-auto flex items-center gap-2 text-sm text-emerald-400"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Auto-cycling
          </motion.span>
        </div>

        {/* Translation Display */}
        <div className="grid md:grid-cols-2 min-h-[300px]">
          <div className="p-8 border-b md:border-b-0 md:border-r border-glass-border">
            <AnimatePresence mode="wait">
              <motion.div
                key={`src-${sampleIndex}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <HiPencil className="w-6 h-6 text-accent" />
                  <span className="text-sm font-medium text-muted uppercase tracking-wider">{currentSample.srcLang}</span>
                </div>
                <p className="text-2xl md:text-3xl font-bold leading-relaxed">{currentSample.sourceText}</p>
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-400">
                    Detected: {currentSample.detected}
                  </span>
                  <span className="text-muted">{currentSample.confidence}% confidence</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="p-8 bg-gradient-to-br from-accent/5 to-accent2/5">
            <div className="flex items-center gap-2 mb-4">
              <HiTranslate className="w-6 h-6 text-accent2" />
              <span className="text-sm font-medium text-muted uppercase tracking-wider">{currentSample.tgtLang}</span>
            </div>
            <p className="text-2xl md:text-3xl font-bold leading-relaxed gradient-text">
              {typedTranslation}
              <motion.span
                className="inline-block w-0.5 h-8 ml-1 bg-accent align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            </p>
            <div className="mt-4 flex items-center gap-3 text-sm">
              <span className="rounded-full bg-accent/20 px-3 py-1 text-accent flex items-center gap-1">
                <HiLightningBolt className="w-4 h-4" /> {currentSample.latency}ms
              </span>
              <span className="text-muted">Neural Translation</span>
            </div>
          </div>
        </div>
      </FloatingCard3D>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <FloatingCard3D key={stat.label} delay={index * 0.1} className="p-6 text-center">
            <motion.span
              className="text-accent mb-3 flex justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
            >
              {stat.icon}
            </motion.span>
            <div className="text-4xl md:text-5xl font-bold gradient-text">
              {stat.value}
              <span className="text-xl">{stat.unit}</span>
            </div>
            <p className="text-sm text-muted mt-2">{stat.label}</p>
          </FloatingCard3D>
        ))}
      </div>

      {/* Features Grid */}
      <div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Powered by <span className="gradient-text">Advanced AI</span>
          </h2>
          <p className="text-xl text-muted max-w-2xl mx-auto">
            Cutting-edge neural networks deliver translations that understand context, idioms, and cultural nuances.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FloatingCard3D key={feature.title} delay={index * 0.08} className="p-6 group">
              <motion.div
                className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} text-white mb-4`}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                {feature.icon}
              </motion.div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-accent transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted leading-relaxed">{feature.desc}</p>
            </FloatingCard3D>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <FloatingCard3D className="p-12 text-center bg-gradient-to-br from-accent/10 via-transparent to-accent2/10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to break language barriers?
          </h2>
          <p className="text-xl text-muted mb-8 max-w-2xl mx-auto">
            Join thousands using LinguaAI for seamless multilingual communication.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/text">
              <motion.button
                className="glow-button rounded-2xl px-8 py-4 text-lg font-semibold text-white"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Get Started Free →
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </FloatingCard3D>
    </section>
  );
}
