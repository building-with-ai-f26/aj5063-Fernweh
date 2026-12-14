# Sponsor Memo — Invest, Maintain, or Sunset

**Due:** Monday, Dec 14, 2026 at noon, New York time  
**Product:** Fernweh ([Live URL](https://aj5063-fernweh.onrender.com))  
**Builder:** Asha James

---

## 1. Executive Call: `INVEST`
Group trips die in the group chat: no one owns the plan, budgets go unspoken, the loudest friend wins. Fernweh is a virtual travel agent: friend profiles and budgets → AI trip plan → blind voting with one veto each → fair compromise → booking links. It's live on Render, secured (server-side key, rate limits, $5 spend cap), tracked in PostHog, and has an eval set. I'm the target user: I organize these trips every year. The core loop works. What's missing is real place data and real groups, not more AI. Continue investing.

---

## 2. Real Usage & Evidence

- **Users & sessions (with PostHog evidence):** PostHog tracking (events + session replay) is live. Usage so far is class testing plus one outside tester, so the next step is real friend groups.
- **What worked in their hands:** The outside tester completed the full flow unassisted and liked the idea.
- **Where they got stuck or what broke:** She said the design looked plain, which led to a contrast/design pass.

---

## 3. Total Cost of Ownership (TCO) & Unit Economics
Projected over the next 3 months.

| Cost Category | Actual Spend | Notes |
| :--- | :--- | :--- |
| **Coding Agent / Build Tokens** | `$60` | Claude Pro, $20/mo × 3 |
| **Runtime Inference / API Calls** | `≈ $15/mo at 100 trips` | Avg `$0.15` per group trip on gemini-3.8-flash ($0.375/M in, $1.875/M out): plan ~$0.016 (~1.5K in / 8.2K out; eval run confirmed ~$0.015), swaps + compromise ~$0.01, booking-link web lookups ~$0.02 × ~6, cached ≈ $0.12. Web search, not the model, is most of the cost; Google Places should cut it. OpenRouter spend cap stays on. |
| **Hosting & Infrastructure** | `$21` | Render paid instance $7/mo × 3 (removes ~50s cold start). Supabase, PostHog, GitHub Pages $0 on free tiers. Google Places expected $0 at pilot scale, with a budget cap set. No custom domain. |
| **Builder Hours** | ~5 hrs/week × 12 weeks = ~60 hrs | my time: building, user testing with friend groups, evals |
| **Total Sprint Cost** | **≈ $81 fixed + ~$0.15/trip + ~60 hrs** | |

**Model choice:** gemini-3.8-flash scores 74/80 on my 10-case eval set vs. 77/80 for the free model (up from a 64/80 baseline). Same prompt, run on the Nov 29 app version because the test set predates the min/max budget change. The drop comes from picks not naming which friend they're for, plus two closed or duplicate restaurants. Closed restaurants are a data problem, not a model problem, which is why Google Places is the first priority.
**Domain expertise:** a travel advisor (Fora-style), for how advisors curate group trips and how booking commissions work. Helpful, not a blocker. No stakeholder meeting needed now.

---

## 4. What Broke (and How You Recovered)

- **Free model quota ran out** → switched to paid gemini-3.8-flash.
- **Single-threaded server froze for all users** when one request hung → threaded server.
- **Stuck card swap blocked the vote reveal** → fixed.
- **API key exposed in a screenshot** → rotated, deleted the extra keys, new key with a $5 cap.
- **Coding agent killed my running server** → added an AGENTS.md rule.
- **Rollback** tested on Render: live again in ~1 minute.

---

## 5. Risks & Next 30 Days

**Risks:** (1) Invented or closed places (evals caught a closed restaurant and a duplicate under an old name; mitigated by verified links + Google fallback; Places API fixes the root cause). (2) Rate limit can be bypassed by IP spoofing (documented in SECURITY.md; fix before wider launch). (3) Privacy of friends' names/budgets once trips are stored (access rules + privacy note).

**Next 30 days:** 1) Google Places for real place data and photos. 2) Shared trips via Supabase so each friend votes from their own phone. 3) Move to paid Render. 4) Update the test set to the min/max budget format, tighten the prompt on naming friends, re-run evals. 5) Pilot with 3–5 real friend groups.

**Success at 3 months:** 3–5 groups plan end-to-end, at least one books through Fernweh, and the paid model scores ≥ 77/80 on evals.
