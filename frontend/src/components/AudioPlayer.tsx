import { motion } from "framer-motion";
import { HiVolumeUp } from "react-icons/hi";

interface AudioPlayerProps {
  src: string;
}

export function AudioPlayer({ src }: AudioPlayerProps): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent2"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <HiVolumeUp className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <p className="text-sm font-medium">Generated Audio</p>
            <p className="text-xs text-muted">AI Synthesized Voice</p>
          </div>
        </div>
        <motion.span
          className="rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent"
          whileHover={{ scale: 1.05 }}
        >
          MP3
        </motion.span>
      </div>
      
      <div className="relative">
        <audio
          className="w-full h-12 rounded-lg"
          controls
          preload="metadata"
          src={src}
          style={{
            filter: "hue-rotate(260deg) saturate(1.2)",
          }}
        />
        {/* Custom overlay glow */}
        <div
          className="absolute inset-0 rounded-lg pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.1), transparent)",
            mixBlendMode: "overlay",
          }}
        />
      </div>
    </motion.div>
  );
}
