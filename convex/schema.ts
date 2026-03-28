import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  stems: defineTable({
    parentId: v.union(v.id("stems"), v.null()),
    tracks: v.array(
      v.object({
        slot: v.number(),
        loopId: v.string(),
        soundpack: v.string(),
        enabled: v.boolean(),
      })
    ),
    depth: v.number(),
    ancestorIds: v.array(v.id("stems")),
    sessionId: v.string(),
    createdAt: v.number(),
  })
    .index("by_parent", ["parentId"])
    .index("by_session", ["sessionId"]),

  stemEvents: defineTable({
    stemId: v.id("stems"),
    eventType: v.union(
      v.literal("view"),
      v.literal("remix_start"),
      v.literal("remix_publish"),
      v.literal("share_click")
    ),
    sessionId: v.string(),
    createdAt: v.number(),
  })
    .index("by_stem", ["stemId"])
    .index("by_stem_session_type", ["stemId", "sessionId", "eventType"]),
});
