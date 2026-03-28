interface TransportProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
}

export function Transport({ isPlaying, onPlay, onStop }: TransportProps) {
  return (
    <div className="flex items-center gap-3 py-3">
      <button
        onClick={isPlaying ? onStop : onPlay}
        className={`
          w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150
          ${isPlaying ? "bg-accent/20 text-accent shadow-[0_0_12px_#00e5a033]" : "bg-bg-elevated text-text-secondary hover:text-text-primary"}
        `}
        aria-label={isPlaying ? "Stop" : "Play"}
      >
        {isPlaying ? (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h12v12H6z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Playhead visualization */}
      <div className="flex-1 h-1 bg-bg-surface rounded-full overflow-hidden">
        {isPlaying && (
          <div
            className="h-full bg-accent/40 rounded-full"
            style={{
              animation: "playhead 2s linear infinite",
            }}
          />
        )}
      </div>

      <span className="text-text-secondary text-xs font-mono">120 BPM</span>

      <style>{`
        @keyframes playhead {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
