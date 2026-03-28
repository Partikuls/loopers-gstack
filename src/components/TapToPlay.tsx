import type { TrackState } from "../hooks/useAudioEngine";
import { getLoopInfo } from "../lib/loopRegistry";

interface TapToPlayProps {
  tracks: TrackState[];
  onTap: () => void;
}

export function TapToPlay({ tracks, onTap }: TapToPlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-primary cursor-pointer select-none"
      onClick={onTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onTap();
      }}
      role="button"
      tabIndex={0}
      aria-label="Tap to play"
    >
      {/* Track list as setlist */}
      <div className="mb-12 space-y-3">
        {tracks
          .filter((t) => t.enabled)
          .map((track) => {
            const info = getLoopInfo(track.loopId);
            return (
              <div
                key={track.slot}
                className="font-mono text-sm tracking-wider text-text-secondary"
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mr-3"
                  style={{ backgroundColor: info?.packColor ?? "#6b6b6b" }}
                />
                {info?.label ?? track.loopId}
                <span className="text-text-secondary/50 ml-2">
                  {info?.packName}
                </span>
              </div>
            );
          })}
      </div>

      {/* Pulsing play button */}
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping" />
        <div className="relative w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center">
          <svg
            className="w-8 h-8 text-accent ml-1"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>

      <p className="mt-8 text-text-secondary text-sm font-body">
        Tap anywhere to play
      </p>
    </div>
  );
}
