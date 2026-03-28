import {
  SOUNDPACKS,
  SOUNDPACK_IDS,
  type SoundpackId,
} from "../lib/loopRegistry";
import { useState } from "react";

interface LoopPaletteProps {
  onSelect: (loopId: string, soundpack: SoundpackId) => void;
  selectedLoopId?: string;
  onClose?: () => void;
}

export function LoopPalette({ onSelect, selectedLoopId, onClose }: LoopPaletteProps) {
  const [activePack, setActivePack] = useState<SoundpackId>("lofi");
  const pack = SOUNDPACKS[activePack];

  return (
    <div className="bg-bg-surface border-t border-bg-elevated">
      {/* Soundpack tabs */}
      <div className="flex gap-1 p-2 pb-0">
        {SOUNDPACK_IDS.map((packId) => {
          const p = SOUNDPACKS[packId];
          const isActive = packId === activePack;
          return (
            <button
              key={packId}
              onClick={() => setActivePack(packId)}
              className={`
                px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all duration-150
                ${
                  isActive
                    ? "text-bg-primary"
                    : "text-text-secondary border border-bg-elevated hover:border-text-secondary"
                }
              `}
              style={isActive ? { backgroundColor: p.color } : undefined}
            >
              {p.name}
            </button>
          );
        })}
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto text-text-secondary hover:text-text-primary p-1"
            aria-label="Close palette"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        )}
      </div>

      {/* Loop grid */}
      <div className="grid grid-cols-4 gap-1 p-2">
        {pack.loops.map((loop) => {
          const isSelected = loop.id === selectedLoopId;
          return (
            <button
              key={loop.id}
              onClick={() => onSelect(loop.id, activePack)}
              className={`
                flex flex-col items-center justify-center p-2 rounded text-center
                transition-all duration-150
                ${
                  isSelected
                    ? "ring-1 ring-accent bg-accent/10 text-accent"
                    : "bg-bg-primary text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                }
              `}
            >
              {/* Waveform placeholder */}
              <div
                className="w-full h-4 mb-1 rounded-sm opacity-60"
                style={{ backgroundColor: pack.color }}
              />
              <span className="text-[10px] font-mono truncate w-full">
                {loop.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
