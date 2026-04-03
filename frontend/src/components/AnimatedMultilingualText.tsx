import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

interface AnimatedMultilingualTextProps {
  phrases: string[];
  intervalMs?: number;
  className?: string;
}

export function AnimatedMultilingualText({
  phrases,
  intervalMs = 2000,
  className
}: AnimatedMultilingualTextProps): JSX.Element {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs, phrases.length]);

  const chars = Array.from(phrases[index] ?? "");

  return (
    <span className={className}>
      <AnimatePresence mode="wait">
        <motion.span
          key={`phrase-${index}`}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.2 }}
          className="inline-block"
        >
          {chars.map((char, charIndex) => (
            <motion.span
              key={`char-${index}-${charIndex}`}
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.3, delay: charIndex * 0.02 }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
