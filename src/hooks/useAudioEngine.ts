import { useRef, useCallback, useEffect, useState } from "react";
import * as Tone from "tone";
import { getAudioUrl, SOUNDPACKS } from "../lib/loopRegistry";

export interface TrackState {
  slot: number;
  loopId: string;
  soundpack: string;
  enabled: boolean;
}

interface PlayerEntry {
  player: Tone.Player;
  loopId: string;
}

export function useAudioEngine() {
  const playersRef = useRef<Map<number, PlayerEntry>>(new Map());
  const isPlayingRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState<Set<number>>(new Set());

  const startAudio = useCallback(async () => {
    if (Tone.getContext().state !== "running") {
      await Tone.start();
    }
    setAudioStarted(true);
  }, []);

  const loadTrack = useCallback(
    async (slot: number, loopId: string, file: string) => {
      setLoadingSlots((prev) => new Set(prev).add(slot));

      const existing = playersRef.current.get(slot);
      if (existing?.loopId === loopId) {
        setLoadingSlots((prev) => {
          const next = new Set(prev);
          next.delete(slot);
          return next;
        });
        return;
      }

      if (existing) {
        existing.player.stop();
        existing.player.dispose();
      }

      const player = new Tone.Player({
        url: getAudioUrl(file),
        loop: true,
        onload: () => {
          setLoadingSlots((prev) => {
            const next = new Set(prev);
            next.delete(slot);
            return next;
          });
        },
      }).toDestination();

      playersRef.current.set(slot, { player, loopId });

      try {
        await Tone.loaded();
      } catch {
        // Audio loading failure handled by loadingSlots state
      }
    },
    []
  );

  const play = useCallback(async () => {
    if (!audioStarted) await startAudio();

    Tone.getTransport().bpm.value = 120;
    for (const [, entry] of playersRef.current) {
      if (entry.player.loaded) {
        entry.player.sync().start(0);
      }
    }
    Tone.getTransport().start();
    isPlayingRef.current = true;
    setIsPlaying(true);
  }, [audioStarted, startAudio]);

  const stop = useCallback(() => {
    Tone.getTransport().stop();
    for (const [, entry] of playersRef.current) {
      entry.player.unsync();
      entry.player.stop();
    }
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, []);

  const toggleTrack = useCallback((slot: number, enabled: boolean) => {
    const entry = playersRef.current.get(slot);
    if (entry) {
      entry.player.mute = !enabled;
    }
  }, []);

  const updateTracks = useCallback(
    async (tracks: TrackState[]) => {
      for (const track of tracks) {
        const pack = SOUNDPACKS[track.soundpack as keyof typeof SOUNDPACKS];
        const loop = pack?.loops.find((l) => l.id === track.loopId);
        if (loop) {
          await loadTrack(track.slot, track.loopId, loop.file);
          toggleTrack(track.slot, track.enabled);
        }
      }
    },
    [loadTrack, toggleTrack]
  );

  useEffect(() => {
    return () => {
      stop();
      for (const [, entry] of playersRef.current) {
        entry.player.dispose();
      }
      playersRef.current.clear();
    };
  }, [stop]);

  return {
    isPlaying,
    audioStarted,
    loadingSlots,
    startAudio,
    loadTrack,
    play,
    stop,
    toggleTrack,
    updateTracks,
  };
}
