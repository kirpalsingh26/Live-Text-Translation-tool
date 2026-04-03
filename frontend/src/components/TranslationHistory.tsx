import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "../store/useStore";
import { HiClock, HiDocumentText, HiArrowRight } from "react-icons/hi";

export function TranslationHistory(): JSX.Element {
  const history = useStore((state) => state.history);

  return (
    <aside className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HiClock className="w-5 h-5 text-accent" />
          <h3 className="text-lg font-bold">Recent Translations</h3>
        </div>
        <motion.span
          className="rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent"
          whileHover={{ scale: 1.05 }}
        >
          Last {history.length}
        </motion.span>
      </div>
      
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        <AnimatePresence>
          {history.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-xl p-6 text-center"
            >
              <HiDocumentText className="w-8 h-8 mx-auto mb-2 text-muted" />
              <p className="text-muted text-sm">No translations yet</p>
              <p className="text-xs text-muted mt-1">Start translating to see history</p>
            </motion.div>
          )}
          {history.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -2, boxShadow: "0 10px 30px -10px rgba(139, 92, 246, 0.2)" }}
              className="glass-card rounded-xl p-4 space-y-2 cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-surface px-2 py-0.5 text-muted">
                  {item.src}
                </span>
                <HiArrowRight className="w-3 h-3 text-accent" />
                <span className="rounded-full bg-accent/20 px-2 py-0.5 text-accent">
                  {item.tgt}
                </span>
              </div>
              <p className="text-sm truncate">{item.sourceText}</p>
              <p className="text-sm truncate text-muted">{item.translatedText}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </aside>
  );
}
