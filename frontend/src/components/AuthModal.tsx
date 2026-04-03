import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { HiLockClosed, HiGlobeAlt } from "react-icons/hi";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps): JSX.Element | null {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center p-4"
          style={{ background: "rgba(3, 0, 20, 0.9)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95, rotateX: -10 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="glass-card w-full max-w-md rounded-2xl p-8 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ perspective: "1000px" }}
          >
            {/* Background glow */}
            <motion.div
              className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-accent/30 blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-2">
                <motion.span
                  className="text-accent"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <HiLockClosed className="w-8 h-8" />
                </motion.span>
                <h3 className="text-2xl font-bold">Sign in to download</h3>
              </div>
              <p className="text-sm text-muted mb-6">Only required for audio download access.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted uppercase tracking-wider mb-2 block">Email</label>
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="input-futuristic w-full"
                    type="email"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted uppercase tracking-wider mb-2 block">Password</label>
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="input-futuristic w-full"
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
                
                <motion.button
                  className="glass-card w-full rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-all hover:bg-surface"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <HiGlobeAlt className="w-4 h-4" />
                  Continue with Google
                </motion.button>
                
                <div className="flex gap-3 pt-2">
                  <motion.button
                    onClick={() => {
                      if (email && password) {
                        onSuccess();
                        onClose();
                      }
                    }}
                    className="glow-button flex-1 rounded-xl py-3 text-sm font-semibold text-white"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Continue
                  </motion.button>
                  <motion.button
                    onClick={onClose}
                    className="glass-card flex-1 rounded-xl py-3 text-sm font-medium transition-all hover:bg-surface"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
