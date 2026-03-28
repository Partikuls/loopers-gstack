# TODOS

## Pre-Launch

### Seeding Plan
**What:** Define a concrete seeding plan — which communities, who posts, how to distinguish seeded vs organic views in analytics.
**Why:** "Share to subreddits and Discord" is not a plan. Success criteria reference "organic" chains but there's no definition of organic when manually seeding.
**Pros:** Clearer experiment design, more trustworthy fork rate results.
**Cons:** 1-2 hours of non-coding work.
**Context:** The design doc's Assignment says to find 10 loop-makers first. Those 10 people are the first distribution channel. Consider UTM parameters or referrer-tagged URLs to distinguish seeded traffic from organic reshares.
**Depends on:** The 10 user interviews from "The Assignment."
**Added:** 2026-03-28 via /plan-eng-review (outside voice flagged)

### Content Moderation — Admin Delete
**What:** Add a content removal mechanism — a Convex mutation behind an admin secret that can delete stems.
**Why:** Immutable stems + no auth = no way to handle abuse or takedowns. Even for a 200-person test, someone could publish something offensive in a remix chain.
**Pros:** Basic safety net. ~5 minutes to implement.
**Cons:** Minimal.
**Context:** `deleteStem(adminSecret, stemId)` mutation. Doesn't break immutability for normal users. Consider soft-delete (flag as hidden) to preserve chain integrity for existing remixes.
**Depends on:** Nothing. Can be added anytime.
**Added:** 2026-03-28 via /plan-eng-review (outside voice flagged)

### Audio Loading Retry Logic
**What:** Add retry logic and loading error states for flaky mobile connections.
**Why:** Primary use case is "someone clicks a shared link on their phone." Mobile connections drop. If 3 of 8 loops fail to load, the app is broken.
**Pros:** Better experience on the most common path.
**Cons:** ~15 minutes to implement.
**Context:** Retry button per failed loop + exponential backoff on auto-retry. If all 4 active tracks fail, show a full-page "connection issues, tap to retry" state. The design doc mentions grey-out + error icon but no retry.
**Depends on:** Audio engine implementation.
**Added:** 2026-03-28 via /plan-eng-review (outside voice flagged)

### Loop Licensing Verification
**What:** Verify royalty-free loop licensing covers public derivative works (remixes shared via URL).
**Why:** Most "royalty-free" licenses allow use IN projects but some restrict redistribution of raw samples. If the license doesn't cover public sharing of derivatives, the product is legally exposed.
**Pros:** Legal safety before launch.
**Cons:** Requires reading license terms, possibly contacting creators.
**Context:** Safest approach: self-produced loops or CC0-licensed samples. Splice-style royalty-free packs often have redistribution restrictions. This is open question #1 in the design doc.
**Depends on:** Nothing. Can be done in parallel with development.
**Added:** 2026-03-28 via /plan-eng-review (outside voice flagged)

### Create DESIGN.md
**What:** Create a DESIGN.md file consolidating all design tokens, visual language, and component patterns from the design review.
**Why:** Design decisions are scattered across the review conversation. A single file gives the implementer (and future reviews) one source of truth.
**Pros:** Consistent implementation, faster code review, design system seed for v2.
**Cons:** ~15 minutes to write.
**Context:** Include: color tokens (#0a0a0a bg, #00e5a0 accent, soundpack colors), typography (Space Grotesk display, Inter body, JetBrains Mono tracks), spacing (4px base unit), motion (150/300/500ms), component patterns (track lane, loop palette, bottom sheet, tap-to-play gate, OG image), responsive breakpoints (mobile < 640px, tablet 640-1024, desktop > 1024), accessibility specs (44px touch targets, WCAG AA contrast, keyboard nav, ARIA labels).
**Depends on:** Nothing. Write before implementation begins.
**Added:** 2026-03-28 via /plan-design-review
