import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { VALID_LOOPS, VALID_SOUNDPACKS } from "./loopRegistry";

export const create = mutation({
  args: {
    tracks: v.array(
      v.object({
        slot: v.number(),
        loopId: v.string(),
        soundpack: v.string(),
        enabled: v.boolean(),
      })
    ),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    validateTracks(args.tracks);

    const stemId = await ctx.db.insert("stems", {
      parentId: null,
      tracks: args.tracks,
      depth: 0,
      ancestorIds: [],
      sessionId: args.sessionId,
      createdAt: Date.now(),
    });

    return stemId;
  },
});

export const remix = mutation({
  args: {
    parentId: v.id("stems"),
    tracks: v.array(
      v.object({
        slot: v.number(),
        loopId: v.string(),
        soundpack: v.string(),
        enabled: v.boolean(),
      })
    ),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    validateTracks(args.tracks);

    const parent = await ctx.db.get(args.parentId);
    if (!parent) {
      throw new Error("Parent stem not found");
    }

    // Check at least 1 track changed, at most all 4
    let changedCount = 0;
    for (const track of args.tracks) {
      const parentTrack = parent.tracks.find((t) => t.slot === track.slot);
      if (
        !parentTrack ||
        parentTrack.loopId !== track.loopId ||
        parentTrack.soundpack !== track.soundpack ||
        parentTrack.enabled !== track.enabled
      ) {
        changedCount++;
      }
    }
    if (changedCount === 0) {
      throw new Error("At least one track must be changed to remix");
    }

    const stemId = await ctx.db.insert("stems", {
      parentId: args.parentId,
      tracks: args.tracks,
      depth: parent.depth + 1,
      ancestorIds: [...parent.ancestorIds, parent._id],
      sessionId: args.sessionId,
      createdAt: Date.now(),
    });

    return stemId;
  },
});

export const get = query({
  args: { id: v.id("stems") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getChain = query({
  args: { id: v.id("stems") },
  handler: async (ctx, args) => {
    const stem = await ctx.db.get(args.id);
    if (!stem) return null;

    const ancestors = await Promise.all(
      stem.ancestorIds.map((id) => ctx.db.get(id))
    );

    return {
      ancestors: ancestors.filter(Boolean),
      current: stem,
    };
  },
});

export const getRemixCount = query({
  args: { id: v.id("stems") },
  handler: async (ctx, args) => {
    const remixes = await ctx.db
      .query("stems")
      .withIndex("by_parent", (q) => q.eq("parentId", args.id))
      .collect();
    return remixes.length;
  },
});

export const getRemixes = query({
  args: { id: v.id("stems") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("stems")
      .withIndex("by_parent", (q) => q.eq("parentId", args.id))
      .collect();
  },
});

export const getRecent = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("stems")
      .order("desc")
      .take(20);
  },
});

function validateTracks(
  tracks: Array<{
    slot: number;
    loopId: string;
    soundpack: string;
    enabled: boolean;
  }>
) {
  if (tracks.length !== 4) {
    throw new Error("Exactly 4 tracks required");
  }

  const slots = new Set(tracks.map((t) => t.slot));
  if (slots.size !== 4) {
    throw new Error("Duplicate slot numbers");
  }

  for (const track of tracks) {
    if (track.slot < 0 || track.slot > 3) {
      throw new Error(`Invalid slot number: ${track.slot}`);
    }
    if (!VALID_SOUNDPACKS.includes(track.soundpack)) {
      throw new Error(`Invalid soundpack: ${track.soundpack}`);
    }
    if (!VALID_LOOPS.includes(track.loopId)) {
      throw new Error(`Invalid loop ID: ${track.loopId}`);
    }
  }
}
