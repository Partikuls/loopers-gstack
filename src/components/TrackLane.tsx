import { getLoopInfo } from "../lib/loopRegistry";
import type { TrackState } from "../hooks/useAudioEngine";

interface TrackLaneProps {
  track: TrackState;
  isEditable?: boolean;
  isLocked?: boolean;
  isLoading?: boolean;
  onToggle?: () => void;
  onSelect?: () => void;
  onUnlock?: () => void;
}

export function TrackLane({
  track,
  isEditable = false,
  isLocked = false,
  isLoading = false,
  onToggle,
  onSelect,
  onUnlock,
}: TrackLaneProps) {
  const info = getLoopInfo(track.loopId);
  const packColor = info?.packColor ?? "#6b6b6b";

  return (
    <div
      className={`
        flex items-center h-12 px-3 gap-3 transition-all duration-150
        ${isLocked ? "opacity-40" : ""}
        ${isEditable ? "bg-bg-elevated ring-1 ring-accent/30" : "bg-bg-surface"}
        ${!isLocked && onSelect ? "cursor-pointer hover:bg-bg-elevated" : ""}
      `}
      onClick={!isLocked ? onSelect : undefined}
      role={!isLocked && onSelect ? "button" : undefined}
      tabIndex={!isLocked && onSelect ? 0 : undefined}
      onKeyDown={(e) => {
        if (!isLocked && onSelect && (e.key === "Enter" || e.key === " ")) {
          onSelect();
        }
      }}
    >
      {/* Soundpack color indicator */}
      <div
        className="w-1 h-6 rounded-full shrink-0"
        style={{ backgroundColor: packColor }}
      />

      {/* Track label */}
      <span className="text-text-secondary text-xs font-mono w-16 shrink-0">
        TRK {track.slot + 1}
      </span>

      {/* Loop name */}
      <span className="font-mono text-sm flex-1 truncate">
        {isLoading ? (
          <span className="text-text-secondary animate-pulse">Loading...</span>
        ) : (
          info?.label ?? track.loopId
        )}
      </span>

      {/* Lock icon for remix mode */}
      {isLocked && onUnlock && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onUnlock();
          }}
          className="text-text-secondary hover:text-accent transition-colors p-1"
          aria-label={`Unlock track ${track.slot + 1}`}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6h2c0-1.66 1.34-3 3-3s3 1.34 3 3v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm0 12H6V10h12v10z" />
          </svg>
        </button>
      )}

      {/* Enable/disable toggle */}
      {!isLocked && onToggle && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className={`
            w-8 h-8 rounded flex items-center justify-center transition-all duration-150
            ${track.enabled ? "bg-accent/20 text-accent" : "bg-bg-primary text-text-secondary"}
          `}
          aria-label={`${track.enabled ? "Mute" : "Unmute"} track ${track.slot + 1}`}
        >
          {track.enabled ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
