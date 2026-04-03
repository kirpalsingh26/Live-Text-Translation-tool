import { motion } from "framer-motion";

interface WaveformVisualizerProps {
  bars: number[];
}

export function WaveformVisualizer({ bars }: WaveformVisualizerProps): JSX.Element {
  // Create mirrored bars for audio wave effect
  const mirroredBars = [...bars].reverse();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 relative overflow-hidden"
    >
      {/* Background gradient pulse */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-accent/5 via-accent2/10 to-accent/5"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      
      {/* Main waveform container */}
      <div className="relative h-40 flex items-center justify-center">
        {/* Left side wave (mirrored) */}
        <div className="flex items-center justify-end gap-[2px] h-full flex-1">
          {mirroredBars.slice(0, Math.floor(bars.length / 2)).map((bar, index) => {
            const height = Math.max(8, bar * 3.5);
            const intensity = bar / 30;
            return (
              <motion.div
                key={`left-${index}`}
                className="relative flex flex-col items-center gap-[2px]"
              >
                {/* Top bar */}
                <motion.div
                  className="rounded-full w-[3px] origin-bottom"
                  style={{
                    background: `linear-gradient(180deg, rgba(139, 92, 246, ${0.3 + intensity * 0.7}) 0%, rgba(6, 182, 212, ${0.5 + intensity * 0.5}) 100%)`,
                    boxShadow: bar > 10 ? `0 0 ${bar / 3}px rgba(139, 92, 246, 0.5)` : 'none',
                  }}
                  animate={{ height: `${height}px` }}
                  transition={{ duration: 0.05, ease: "easeOut" }}
                />
                {/* Bottom bar (mirror) */}
                <motion.div
                  className="rounded-full w-[3px] origin-top"
                  style={{
                    background: `linear-gradient(0deg, rgba(139, 92, 246, ${0.2 + intensity * 0.5}) 0%, rgba(6, 182, 212, ${0.3 + intensity * 0.4}) 100%)`,
                  }}
                  animate={{ height: `${height * 0.6}px` }}
                  transition={{ duration: 0.05, ease: "easeOut" }}
                />
              </motion.div>
            );
          })}
        </div>
        
        {/* Center microphone icon pulse */}
        <motion.div
          className="relative z-10 mx-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent2"
          animate={{ 
            scale: [1, 1.1, 1],
            boxShadow: [
              "0 0 20px rgba(139, 92, 246, 0.3)",
              "0 0 40px rgba(139, 92, 246, 0.6)",
              "0 0 20px rgba(139, 92, 246, 0.3)"
            ]
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
          </svg>
        </motion.div>
        
        {/* Right side wave */}
        <div className="flex items-center justify-start gap-[2px] h-full flex-1">
          {bars.slice(0, Math.floor(bars.length / 2)).map((bar, index) => {
            const height = Math.max(8, bar * 3.5);
            const intensity = bar / 30;
            return (
              <motion.div
                key={`right-${index}`}
                className="relative flex flex-col items-center gap-[2px]"
              >
                {/* Top bar */}
                <motion.div
                  className="rounded-full w-[3px] origin-bottom"
                  style={{
                    background: `linear-gradient(180deg, rgba(6, 182, 212, ${0.5 + intensity * 0.5}) 0%, rgba(236, 72, 153, ${0.3 + intensity * 0.7}) 100%)`,
                    boxShadow: bar > 10 ? `0 0 ${bar / 3}px rgba(6, 182, 212, 0.5)` : 'none',
                  }}
                  animate={{ height: `${height}px` }}
                  transition={{ duration: 0.05, ease: "easeOut" }}
                />
                {/* Bottom bar (mirror) */}
                <motion.div
                  className="rounded-full w-[3px] origin-top"
                  style={{
                    background: `linear-gradient(0deg, rgba(6, 182, 212, ${0.3 + intensity * 0.4}) 0%, rgba(236, 72, 153, ${0.2 + intensity * 0.5}) 100%)`,
                  }}
                  animate={{ height: `${height * 0.6}px` }}
                  transition={{ duration: 0.05, ease: "easeOut" }}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
      
      {/* Bottom frequency line */}
      <div className="mt-4 flex items-center justify-center gap-1">
        {Array.from({ length: 50 }).map((_, i) => {
          const barValue = bars[i % bars.length] || 5;
          return (
            <motion.div
              key={`freq-${i}`}
              className="w-1 rounded-full bg-gradient-to-t from-accent/40 to-accent2/40"
              animate={{ height: `${4 + (barValue / 10)}px`, opacity: 0.3 + (barValue / 50) }}
              transition={{ duration: 0.1 }}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
