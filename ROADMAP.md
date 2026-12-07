# Fernweh Roadmap

Positioning: Other apps help you organize a trip. Fernweh helps your group agree on one, and gets smarter about your group's taste with every trip.

## Build 3 (due Nov 23): Shipped — going live + security

Originally planned as "the group decides" (see those items below, now moved to Build 4). Build 3 ended up shipping earlier than planned instead: Fernweh went live on Render — originally a Build 5 goal — along with a full security audit and fixes. See `SECURITY.md` and the Build 3 entry in the Weekly Build Log on the product page.

## Build 4 (due Nov 30): Shipped — output-quality testing

Originally planned as "the group decides + from matches to a plan" (see those items below, now moved to Build 5 / future vision). Build 4 ended up shipping a Track A evaluation instead: a 10-case rubric eval found the AI inventing or misplacing places, especially with vague input. Fixes shipped: an assumptions note, refusing fictional destinations, "leave a slot out rather than guess," budget and duplicate checks in code, and (from an outside reviewer's feedback) Google/Yelp/Tripadvisor links on every card. Score improved from 64/80 to 77/80. See `evals/RUBRIC.md`, `evals/SCORECARD.md`, and the Build 4 entry in the Weekly Build Log on the product page.

## Build 5 (due Dec 7): The group decides + live for the whole group

**Must-have:**
- Structured friend profiles (budget comfort, dietary needs, interests, energy level, dealbreakers, optional notes)
- Hotel suggestions (same cards and voting as restaurants/activities)
- Group results view: "Everyone's in," "Split decision," "Pass"
- Veto tokens (1-2 per person)
- Real place photos via Google Places API (actual photos, ratings, hours; replaces AI-only suggestions and the typographic placeholder cards shipped as an interim fix) — the most direct fix for the neighborhood/fabrication issues found in Build 4 testing
- Cloud launch: join by link, no download (done early — live since Build 3)
- Add a friend mid-planning, with a catch-up view
- Anonymous voting
- Decision deadlines, with a "who hasn't voted" view
- Avoid duplicate suggestions (done — code-level name-similarity dedup shipped in Build 4)

**Stretch:**
- Compromise finder (AI resolves split decisions)
- Budget fairness check
- "Swap this card" button
- Shared final schedule with links
- Light bill splitting (cost per person + who-paid-what log)
- Email/text nudges

## Future vision

- Airbnb comparison table (paste links, compare, vote, cost per person)
- Auto-built itinerary: 2-3 versions from group matches
- Packing list and reminders
- Destination FAQ and transit tips, with "verify this" labels
- Taste profile that learns from in-trip feedback
- Friends' favorites by location
- Destination comparison voting
- Partner perks and booking commissions (inspired by Fora)
