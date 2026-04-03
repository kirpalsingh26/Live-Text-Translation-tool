import { motion } from "framer-motion";
import { Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Landing } from "./pages/Landing";
import { TextTranslate } from "./pages/TextTranslate";
import { VoicePage } from "./pages/VoicePage";

// Floating language characters for the translation theme
const floatingChars = [
  { char: "あ", lang: "Japanese" },
  { char: "中", lang: "Chinese" },
  { char: "한", lang: "Korean" },
  { char: "ع", lang: "Arabic" },
  { char: "Ñ", lang: "Spanish" },
  { char: "Ü", lang: "German" },
  { char: "Ç", lang: "French" },
  { char: "Щ", lang: "Russian" },
  { char: "θ", lang: "Greek" },
  { char: "अ", lang: "Hindi" },
  { char: "ה", lang: "Hebrew" },
  { char: "ß", lang: "German" },
  { char: "ñ", lang: "Spanish" },
  { char: "ø", lang: "Danish" },
  { char: "語", lang: "Japanese" },
  { char: "Å", lang: "Swedish" },
  { char: "ą", lang: "Polish" },
  { char: "ệ", lang: "Vietnamese" },
];

function TranslationBackground(): JSX.Element {
  return (
    <div className="scene-3d">
      {/* Animated grid floor */}
      <div className="grid-floor" />
      
      {/* Floating orbs */}
      <motion.div
        className="orb orb-1"
        animate={{
          x: [0, 50, 0, -30, 0],
          y: [0, -30, 20, -10, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="orb orb-2"
        animate={{
          x: [0, -40, 20, 0],
          y: [0, 40, -20, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="orb orb-3"
        animate={{
          x: [0, 30, -20, 0],
          y: [0, -50, 30, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Star particles */}
      <div className="stars" />
      
      {/* Floating language characters */}
      {floatingChars.map((item, index) => (
        <motion.div
          key={index}
          className="absolute text-4xl font-bold select-none pointer-events-none"
          style={{
            left: `${10 + (index * 7) % 80}%`,
            top: `${15 + (index * 11) % 70}%`,
            color: `var(--accent${index % 3 === 0 ? '' : index % 3 === 1 ? '-2' : '-3'})`,
            opacity: 0.15,
            textShadow: `0 0 20px currentColor`,
          }}
          animate={{
            y: [0, -30 - (index * 5), 20, -10, 0],
            x: [0, 15 + (index * 3), -10, 5, 0],
            rotate: [0, 10, -10, 5, 0],
            scale: [1, 1.1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: 15 + index * 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.5,
          }}
        >
          {item.char}
        </motion.div>
      ))}
    </div>
  );
}

export function App(): JSX.Element {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg text-text">
      {/* Translation-themed Animated Background */}
      <TranslationBackground />

      {/* Navbar */}
      <div className="relative z-20">
        <Navbar />
      </div>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <Routes>
          <Route
            path="/"
            element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <Landing />
              </motion.div>
            }
          />
          <Route
            path="/text"
            element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <TextTranslate />
              </motion.div>
            }
          />
          <Route
            path="/voice"
            element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <VoicePage />
              </motion.div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
