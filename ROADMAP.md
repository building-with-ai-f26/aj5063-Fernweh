# Fernweh Roadmap

Positioning: Other apps help you organize a trip. Fernweh helps your group agree on one, and gets smarter about your group's taste with every trip.

## Build 3 (due Nov 23): Shipped — going live + security

Originally planned as "the group decides" (see those items below, now moved to Build 4). Build 3 ended up shipping earlier than planned instead: Fernweh went live on Render — originally a Build 5 goal — along with a full security audit and fixes. See `SECURITY.md` and the Build 3 entry in the Weekly Build Log on the product page.

## Build 4 (due Nov 30): Shipped — output-quality testing

Originally planned as "the group decides + from matches to a plan" (see those items below, now moved to Build 5 / future vision). Build 4 ended up shipping a Track A evaluation instead: a 10-case rubric eval found the AI inventing or misplacing places, especially with vague input. Fixes shipped: an assumptions note, refusing fictional destinations, "leave a slot out rather than guess," budget and duplicate checks in code, and (from an outside reviewer's feedback) Google/Yelp/Tripadvisor links on every card. Score improved from 64/80 to 77/80. See `evals/RUBRIC.md`, `evals/SCORECARD.md`, and the Build 4 entry in the Weekly Build Log on the product page.

## Build 5 (due Dec 7): Shipped — the group decides, live for the whole group

**Must-have:**
- Structured friend profiles (budget comfort, dietary needs, interests, energy level, dealbreakers, optional notes) — done
- Hotel suggestions (same cards and voting as restaurants/activities) — done
- Group results view: "Everyone's in," "Split decision," "Pass" — done
- Veto tokens (1 per person) — done (shipped as one veto per friend, not 1-2)
- Real place photos via Google Places API — **not shipped, carried forward.** Cards are still AI-only and typographic; this is still the most direct fix for the neighborhood/fabrication issues found in Build 4 testing.
- Cloud launch: join by link, no download (done early — live since Build 3)
- Add a friend mid-planning, with a catch-up view — **not shipped, carried forward**
- Anonymous voting — **partially shipped as blind voting**: a friend never sees another friend's votes while voting, but a veto still names the friend who cast it once results are revealed. Full anonymity (hiding who cast a veto) is carried forward.
- Decision deadlines, with a "who hasn't voted" view — **not shipped, carried forward.** A live "X of Y friends have finished voting" count shipped instead; no deadline mechanism or named list of who's missing yet.
- Avoid duplicate suggestions (done — code-level name-similarity dedup shipped in Build 4)

**Stretch:**
- Compromise finder (AI resolves split decisions) — done
- Budget fairness check — done
- "Swap this card" button — done
- Shared final schedule with links — **not shipped.** A bookings page (checklist, verified booking links, reservation-request text) shipped instead of a dated/scheduled itinerary view.
- Light bill splitting (cost per person + who-paid-what log) — **not shipped.** The budget fairness check covers cost-per-person math; there's no paid-by log.
- Email/text nudges — **not shipped, carried forward**

**Also shipped, outside the original Build 5 list:**
- A rollback test (redeployed the previous Render build; live again in ~1 minute)
- A switch from a free OpenRouter model (hit its daily quota mid-testing) to `google/gemini-3.8-flash`
- A full contrast-and-depth design pass (deep cypress card headers, layered cards with shadows, a dark home-page band), prompted by outside-tester feedback that the look felt plain

## Future vision

- Airbnb comparison table (paste links, compare, vote, cost per person)
- Auto-built itinerary: 2-3 versions from group matches
- Packing list and reminders
- Destination FAQ and transit tips, with "verify this" labels
- Taste profile that learns from in-trip feedback
- Friends' favorites by location
- Destination comparison voting
- Partner perks and booking commissions (inspired by Fora)
