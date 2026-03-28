import { useState, useCallback, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { TrackLane } from "../components/TrackLane";
import { LoopPalette } from "../components/LoopPalette";
import { Transport } from "../components/Transport";
import { ChainView } from "../components/ChainView";
import { TapToPlay } from "../components/TapToPlay";
import { useAudioEngine, type TrackState } from "../hooks/useAudioEngine";
import { useSession } from "../hooks/useSession";
import { SOUNDPACKS, type SoundpackId } from "../lib/loopRegistry";

export function StemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sessionId = useSession();
  const stem = useQuery(
    api.stems.get,
    id ? { id: id as Id<"stems"> } : "skip"
  );
  const logEvent = useMutation(api.events.log);
  const remixStem = useMutation(api.stems.remix);
  const engine = useAudioEngine();

  // Remix mode state
  const [isRemixing, setIsRemixing] = useState(false);
  const [remixTracks, setRemixTracks] = useState<TrackState[]>([]);
  const [editableSlots, setEditableSlots] = useState<Set<number>>(new Set());
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [showTapToPlay, setShowTapToPlay] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewLogged, setViewLogged] = useState(false);

  // Log view event (once per session)
  useEffect(() => {
    if (stem && !viewLogged) {
      logEvent({
        stemId: stem._id,
        eventType: "view",
        sessionId,
      });
      setViewLogged(true);
    }
  }, [stem, viewLogged, logEvent, sessionId]);

  // Load audio when stem loads
  useEffect(() => {
    if (stem && !isRemixing) {
      engine.updateTracks(stem.tracks);
    }
  }, [stem?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTapToPlay = useCallback(async () => {
    setShowTapToPlay(false);
    await engine.updateTracks(stem!.tracks);
    await engine.play();
  }, [engine, stem]);

  const handleRemixStart = useCallback(() => {
    if (!stem) return;
    logEvent({
      stemId: stem._id,
      eventType: "remix_start",
      sessionId,
    });

    // Default: Track 4 (slot 3) is editable
    const defaultSlot = 3;
    setEditableSlots(new Set([defaultSlot]));
    setRemixTracks(stem.tracks.map((t) => ({ ...t })));
    setIsRemixing(true);
    setSelectedSlot(defaultSlot);
  }, [stem, logEvent, sessionId]);

  const handleUnlockSlot = useCallback((slot: number) => {
    setEditableSlots((prev) => {
      const next = new Set(prev);
      next.add(slot);
      return next;
    });
  }, []);

  const handleLoopSelect = useCallback(
    (loopId: string, soundpack: SoundpackId) => {
      if (selectedSlot === null) return;
      setRemixTracks((prev) =>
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

  const handleToggle = useCallback(
    (slot: number) => {
      setRemixTracks((prev) =>
        prev.map((t) => (t.slot === slot ? { ...t, enabled: !t.enabled } : t))
      );
      const track = remixTracks.find((t) => t.slot === slot);
      if (track) {
        engine.toggleTrack(slot, !track.enabled);
      }
    },
    [remixTracks, engine]
  );

  const handlePublishRemix = useCallback(async () => {
    if (!stem || publishing) return;
    setPublishing(true);
    try {
      const newStemId = await remixStem({
        parentId: stem._id,
        tracks: remixTracks,
        sessionId,
      });
      await logEvent({
        stemId: stem._id,
        eventType: "remix_publish",
        sessionId,
      });
      navigate(`/s/${newStemId}`);
    } catch (err) {
      console.error("Remix publish failed:", err);
      setPublishing(false);
    }
  }, [stem, publishing, remixStem, remixTracks, sessionId, logEvent, navigate]);

  const handleShare = useCallback(async () => {
    if (!stem) return;
    const url = `${window.location.origin}/s/${stem._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select text
      prompt("Copy this link:", url);
    }
    logEvent({
      stemId: stem._id,
      eventType: "share_click",
      sessionId,
    });
  }, [stem, logEvent, sessionId]);

  // Loading state
  if (stem === undefined) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-text-secondary animate-pulse font-mono text-sm">
          Loading stem...
        </div>
      </div>
    );
  }

  // 404 state: redirect to create with message
  if (stem === null) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-6 p-4">
        <p className="text-text-secondary text-center">
          This stem doesn't exist anymore.
        </p>
        <Link
          to="/"
          className="bg-accent text-bg-primary px-6 py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider hover:shadow-[0_0_20px_#00e5a033] transition-all"
        >
          Make your own
        </Link>
      </div>
    );
  }

  const displayTracks = isRemixing ? remixTracks : stem.tracks;

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Tap to play gate */}
      {showTapToPlay && (
        <TapToPlay tracks={stem.tracks} onTap={handleTapToPlay} />
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-bg-elevated">
        <Link
          to="/"
          className="text-lg font-display font-bold tracking-tight hover:text-accent transition-colors"
        >
          LOOPERS
        </Link>
        {isRemixing && (
          <button
            onClick={() => {
              setIsRemixing(false);
              setSelectedSlot(null);
              engine.updateTracks(stem.tracks);
            }}
            className="text-text-secondary text-xs font-mono hover:text-text-primary transition-colors"
          >
            Back to original
          </button>
        )}
        {!isRemixing && (
          <Link
            to="/"
            className="text-text-secondary text-xs font-mono hover:text-accent transition-colors"
          >
            Create New
          </Link>
        )}
      </header>

      {/* Track grid */}
      <main className="flex-1 flex flex-col">
        <div className="p-4 space-y-0.5">
          {displayTracks.map((track) => {
            const isEditable = isRemixing && editableSlots.has(track.slot);
            const isLocked = isRemixing && !editableSlots.has(track.slot);
            return (
              <TrackLane
                key={track.slot}
                track={track}
                isEditable={isEditable && selectedSlot === track.slot}
                isLocked={isLocked}
                isLoading={engine.loadingSlots.has(track.slot)}
                onToggle={
                  isEditable ? () => handleToggle(track.slot) : undefined
                }
                onSelect={
                  isEditable
                    ? () =>
                        setSelectedSlot(
                          selectedSlot === track.slot ? null : track.slot
                        )
                    : undefined
                }
                onUnlock={isLocked ? () => handleUnlockSlot(track.slot) : undefined}
              />
            );
          })}
        </div>

        {/* Transport */}
        <div className="px-4">
          <Transport
            isPlaying={engine.isPlaying}
            onPlay={async () => {
              await engine.updateTracks(displayTracks);
              await engine.play();
            }}
            onStop={engine.stop}
          />
        </div>

        {/* Actions */}
        <div className="px-4 space-y-2">
          {isRemixing ? (
            <button
              onClick={handlePublishRemix}
              disabled={publishing}
              className={`
                w-full py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider
                transition-all duration-150
                ${
                  !publishing
                    ? "bg-accent text-bg-primary hover:shadow-[0_0_20px_#00e5a033] active:scale-[0.98]"
                    : "bg-bg-elevated text-text-secondary cursor-not-allowed"
                }
              `}
            >
              {publishing ? "Publishing..." : "Publish Remix"}
            </button>
          ) : (
            <>
              <button
                onClick={handleRemixStart}
                className="w-full py-3 rounded-lg bg-accent text-bg-primary font-display font-bold text-sm uppercase tracking-wider hover:shadow-[0_0_20px_#00e5a033] active:scale-[0.98] transition-all duration-150"
              >
                Remix This
              </button>
              <div className="flex gap-2">
                <button
                  onClick={handleShare}
                  className="flex-1 py-2 rounded-lg bg-bg-surface text-text-secondary text-xs font-mono hover:text-text-primary transition-colors"
                >
                  {copied ? "Link Copied!" : "Copy Link"}
                </button>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: "Check out this loop",
                        url: `${window.location.origin}/s/${stem._id}`,
                      });
                    } else {
                      handleShare();
                    }
                  }}
                  className="flex-1 py-2 rounded-lg bg-bg-surface text-text-secondary text-xs font-mono hover:text-text-primary transition-colors"
                >
                  Share
                </button>
              </div>
            </>
          )}
        </div>

        {/* Chain view */}
        <div className="px-4 mt-6 pb-4">
          <ChainView stemId={stem._id} />
        </div>

        {/* Loop palette for remix mode */}
        {isRemixing && selectedSlot !== null && (
          <LoopPalette
            onSelect={handleLoopSelect}
            selectedLoopId={
              remixTracks.find((t) => t.slot === selectedSlot)?.loopId
            }
            onClose={() => setSelectedSlot(null)}
          />
        )}
      </main>
    </div>
  );
}
