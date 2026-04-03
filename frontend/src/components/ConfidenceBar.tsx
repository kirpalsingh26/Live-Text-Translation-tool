import { motion } from "framer-motion";
import { HiCursorClick, HiSparkles, HiLightningBolt, HiExclamation } from "react-icons/hi";

interface ConfidenceBarProps {
  confidence: number;
}

export function ConfidenceBar({ confidence }: ConfidenceBarProps): JSX.Element {
  const pct = Math.max(0, Math.min(100, Math.round(confidence * 100)));
  
  // Dynamic colors based on confidence
  const getGradient = () => {
    if (pct < 70) return "from-rose-500 via-orange-500 to-amber-500";
    if (pct < 85) return "from-amber-500 via-yellow-500 to-lime-500";
    return "from-emerald-500 via-cyan-500 to-blue-500";
  };
  
  const getGlow = () => {
    if (pct < 70) return "rgba(239, 68, 68, 0.5)";
    if (pct < 85) return "rgba(245, 158, 11, 0.5)";
    return "rgba(16, 185, 129, 0.5)";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted flex items-center gap-2">
          <HiCursorClick className="w-4 h-4" />
          Confidence Score
        </span>
        <motion.span
          className={`text-lg font-bold ${pct >= 85 ? "text-emerald-400" : pct >= 70 ? "text-amber-400" : "text-rose-400"}`}
          key={pct}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {pct}%
        </motion.span>
      </div>
      
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-surface">
        {/* Background track */}
        <div className="absolute inset-0 bg-gradient-to-r from-surface to-surface-2 opacity-50" />
        
        {/* Animated fill */}
        <motion.div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getGradient()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{
            boxShadow: `0 0 20px ${getGlow()}, inset 0 1px 0 rgba(255,255,255,0.2)`,
          }}
        />
        
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
          style={{ width: "50%" }}
        />
      </div>
      
      {/* Status text */}
      <motion.p
        className={`text-xs flex items-center gap-1 ${pct >= 85 ? "text-emerald-400" : pct >= 70 ? "text-amber-400" : "text-rose-400"}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {pct >= 85 ? <><HiSparkles className="w-3 h-3" /> Excellent translation quality</> : pct >= 70 ? <><HiLightningBolt className="w-3 h-3" /> Good translation quality</> : <><HiExclamation className="w-3 h-3" /> Consider rephrasing</>}
      </motion.p>
    </div>
  );
}
