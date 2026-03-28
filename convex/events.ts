import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const log = mutation({
  args: {
    stemId: v.id("stems"),
    eventType: v.union(
      v.literal("view"),
      v.literal("remix_start"),
      v.literal("remix_publish"),
      v.literal("share_click")
    ),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    // Dedup view events: one per session per stem
    if (args.eventType === "view") {
      const existing = await ctx.db
        .query("stemEvents")
        .withIndex("by_stem_session_type", (q) =>
          q
            .eq("stemId", args.stemId)
            .eq("sessionId", args.sessionId)
            .eq("eventType", "view")
        )
        .first();
      if (existing) return existing._id;
    }

    return await ctx.db.insert("stemEvents", {
      stemId: args.stemId,
      eventType: args.eventType,
      sessionId: args.sessionId,
      createdAt: Date.now(),
    });
  },
});

export const getStats = query({
  args: { stemId: v.id("stems") },
  handler: async (ctx, args) => {
    const events = await ctx.db
      .query("stemEvents")
      .withIndex("by_stem", (q) => q.eq("stemId", args.stemId))
      .collect();

    const views = new Set(
      events
        .filter((e) => e.eventType === "view")
        .map((e) => e.sessionId)
    ).size;

    const remixStarts = events.filter(
      (e) => e.eventType === "remix_start"
    ).length;

    const remixPublishes = events.filter(
      (e) => e.eventType === "remix_publish"
    ).length;

    const shareClicks = events.filter(
      (e) => e.eventType === "share_click"
    ).length;

    return {
      views,
      remixStarts,
      remixPublishes,
      shareClicks,
      forkRate: views > 0 ? remixPublishes / views : 0,
    };
  },
});
