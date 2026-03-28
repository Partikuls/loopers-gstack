// Client-side copy of the loop registry (shared types with convex/loopRegistry.ts)
export const SOUNDPACKS = {
  lofi: {
    name: "Lo-fi Chill",
    color: "#7c93c3",
    loops: [
      { id: "lofi_kick", label: "Kick", file: "lofi/kick.ogg" },
      { id: "lofi_snare", label: "Snare", file: "lofi/snare.ogg" },
      { id: "lofi_hihat", label: "Hi-hat", file: "lofi/hihat.ogg" },
      { id: "lofi_bass", label: "Bass", file: "lofi/bass.ogg" },
      { id: "lofi_keys", label: "Keys", file: "lofi/keys.ogg" },
      { id: "lofi_pad", label: "Pad", file: "lofi/pad.ogg" },
      { id: "lofi_melody", label: "Melody", file: "lofi/melody.ogg" },
      { id: "lofi_texture", label: "Texture", file: "lofi/texture.ogg" },
    ],
  },
  trap: {
    name: "Trap Energy",
    color: "#e05858",
    loops: [
      { id: "trap_808", label: "808", file: "trap/808.ogg" },
      { id: "trap_clap", label: "Clap", file: "trap/clap.ogg" },
      { id: "trap_hihat", label: "Hi-hat Roll", file: "trap/hihat.ogg" },
      { id: "trap_bass", label: "Bass", file: "trap/bass.ogg" },
      { id: "trap_synth", label: "Synth Lead", file: "trap/synth.ogg" },
      { id: "trap_vocal", label: "Vocal Chop", file: "trap/vocal.ogg" },
      { id: "trap_perc", label: "Perc", file: "trap/perc.ogg" },
      { id: "trap_ambient", label: "Ambient", file: "trap/ambient.ogg" },
    ],
  },
  house: {
    name: "House Groove",
    color: "#f0b429",
    loops: [
      { id: "house_kick", label: "Kick", file: "house/kick.ogg" },
      { id: "house_hihat", label: "Offbeat HH", file: "house/hihat.ogg" },
      { id: "house_clap", label: "Clap", file: "house/clap.ogg" },
      { id: "house_bass", label: "Bass", file: "house/bass.ogg" },
      { id: "house_organ", label: "Organ", file: "house/organ.ogg" },
      { id: "house_stab", label: "Stab", file: "house/stab.ogg" },
      { id: "house_ride", label: "Ride", file: "house/ride.ogg" },
      { id: "house_shaker", label: "Shaker", file: "house/shaker.ogg" },
    ],
  },
} as const;

export type SoundpackId = keyof typeof SOUNDPACKS;
export const SOUNDPACK_IDS = Object.keys(SOUNDPACKS) as SoundpackId[];

export type LoopInfo = (typeof SOUNDPACKS)[SoundpackId]["loops"][number];

export function getLoopInfo(loopId: string) {
  for (const [packId, pack] of Object.entries(SOUNDPACKS)) {
    const loop = pack.loops.find((l) => l.id === loopId);
    if (loop) {
      return {
        ...loop,
        soundpack: packId as SoundpackId,
        packName: pack.name,
        packColor: pack.color,
      };
    }
  }
  return null;
}

export function getAudioUrl(file: string): string {
  return `/audio/${file}`;
}
