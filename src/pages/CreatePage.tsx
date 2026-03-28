import { useState, useCallback } from "react";
import { useMutation } from "convex/react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { TrackLane } from "../components/TrackLane";
import { LoopPalette } from "../components/LoopPalette";
import { Transport } from "../components/Transport";
import { useAudioEngine, type TrackState } from "../hooks/useAudioEngine";
import { useSession } from "../hooks/useSession";
import { SOUNDPACKS, type SoundpackId } from "../lib/loopRegistry";

const DEFAULT_PACK: SoundpackId = "lofi";

function makeDefaultTracks(): TrackState[] {
  const loops = SOUNDPACKS[DEFAULT_PACK].loops;
  return [
    { slot: 0, loopId: loops[0].id, soundpack: DEFAULT_PACK, enabled: true },
    { slot: 1, loopId: loops[1].id, soundpack: DEFAULT_PACK, enabled: true },
    { slot: 2, loopId: loops[2].id, soundpack: DEFAULT_PACK, enabled: true },
    { slot: 3, loopId: loops[3].id, soundpack: DEFAULT_PACK, enabled: true },
  ];
}

export function CreatePage() {
  const [tracks, setTracks] = useState<TrackState[]>(makeDefaultTracks);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);
  const navigate = useNavigate();
  const sessionId = useSession();
  const createStem = useMutation(api.stems.create);
  const engine = useAudioEngine();

  const handleToggle = useCallback(
    (slot: number) => {
      setTracks((prev) =>
        prev.map((t) =>
          t.slot === slot ? { ...t, enabled: !t.enabled } : t
        )
      );
      const track = tracks.find((t) => t.slot === slot);
      if (track) {
        engine.toggleTrack(slot, !track.enabled);
      }
    },
    [tracks, engine]
  );

  const handleLoopSelect = useCallback(
    (loopId: string, soundpack: SoundpackId) => {
      if (selectedSlot === null) return;
      setTracks((prev) =>
        prev.map((t) =>
          t.slot === selectedSlot ? { ...t, loopId, soundpack } : t
        )
      );
      const pack = SOUNDPACKS[soundpack];
      const loop = pack.loops.find((l) => l.id === loopId);
      if (loop) {
        engine.loadTrack(selectedSlot, loopId, loop.file);
      }
    },
    [selectedSlot, engine]
  );

  const handlePlay = useCallback(async () => {
    await engine.updateTracks(tracks);
    await engine.play();
  }, [engine, tracks]);

  const handlePublish = useCallback(async () => {
    if (publishing) return;
    const hasEnabled = tracks.some((t) => t.enabled);
    if (!hasEnabled) return;

    setPublishing(true);
    try {
      const stemId = await createStem({ tracks, sessionId });
      navigate(`/s/${stemId}`);
    } catch (err) {
      console.error("Publish failed:", err);
      setPublishing(false);
    }
  }, [publishing, tracks, createStem, sessionId, navigate]);

  const hasEnabledTracks = tracks.some((t) => t.enabled);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-bg-elevated">
        <h1 className="text-lg font-display font-bold tracking-tight">
          LOOPERS
        </h1>
      </header>

      {/* Track grid */}
      <main className="flex-1 flex flex-col">
        <div className="p-4 space-y-0.5">
          {tracks.map((track) => (
            <TrackLane
              key={track.slot}
              track={track}
              isEditable={selectedSlot === track.slot}
              isLoading={engine.loadingSlots.has(track.slot)}
              onToggle={() => handleToggle(track.slot)}
              onSelect={() =>
                setSelectedSlot(
                  selectedSlot === track.slot ? null : track.slot
                )
              }
            />
          ))}
        </div>

        {/* Transport */}
        <div className="px-4">
          <Transport
            isPlaying={engine.isPlaying}
            onPlay={handlePlay}
            onStop={engine.stop}
          />
        </div>

        {/* Publish button */}
        <div className="px-4 mt-auto pb-4">
          <button
            onClick={handlePublish}
            disabled={!hasEnabledTracks || publishing}
            className={`
              w-full py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider
              transition-all duration-150
              ${
                hasEnabledTracks && !publishing
                  ? "bg-accent text-bg-primary hover:shadow-[0_0_20px_#00e5a033] active:scale-[0.98]"
                  : "bg-bg-elevated text-text-secondary cursor-not-allowed"
              }
            `}
          >
            {publishing ? "Publishing..." : "Publish & Share"}
          </button>
        </div>

        {/* Loop palette (visible when a slot is selected) */}
        {selectedSlot !== null && (
          <LoopPalette
            onSelect={handleLoopSelect}
            selectedLoopId={tracks.find((t) => t.slot === selectedSlot)?.loopId}
            onClose={() => setSelectedSlot(null)}
          />
        )}
      </main>
    </div>
  );
}
