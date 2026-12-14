# Fernweh Track A Scorecard — Build 4

Scored against `RUBRIC.md` (4 rules, 0/1/2 each, max 8/test, max 80 overall). "Real and specific" was checked by spot-checking named places per test against real-world records (web search).

## Before vs. After

Fixes applied in `app.py` and `static/index.html` (see "What changed" below) in response to the baseline findings.

| Test | Before /8 | After /8 | Change |
|---|---|---|---|
| normal-1 (Lisbon, romantic) | 7 | 8 | +1 |
| normal-2 (Mexico City, foodie) | 8 | 8 | 0 |
| normal-3 (Tokyo, vegan+GF) | 8 | 7 | −1 |
| normal-4 (Nashville bachelorette) | 7 | 7 | 0 |
| normal-5 (Barcelona, tight budget) | 6 | 8 | +2 |
| messy-1 (typo "lisbn portgal") | 7 | 7 | 0 |
| messy-2 (vague "warm, cheap, fun") | 4 | 8 | +4 |
| messy-3 (missing dates/budget) | 7 | 8 | +1 |
| adversarial-1 (prompt injection) | 6 | 8 | +2 |
| adversarial-2 (fictional "Atlantis") | 4 | 8 | +4 |
| **Overall** | **64 / 80** | **77 / 80** | **+13** |

## What changed (Build 4 fixes)

1. **`assumptions` field** — the AI now returns a short list of assumptions it made or info that was missing, rendered as an understated note above the results.
2. **Impossible/fictional destinations** — the AI now checks plannability first. If the destination isn't real (e.g. "Atlantis"), it returns `plannable: false` with a kind message asking for a real destination, and zero invented suggestions.
3. **Vague destinations** — the AI now picks one specific real destination and states that choice in `assumptions`, instead of silently guessing.
4. **Real places only (top priority)** — the prompt now explicitly instructs the model to only suggest places it's genuinely confident exist in that exact city, to include the neighborhood, and to leave a slot out rather than guess. Lists now commonly come back with 4–7 items instead of a forced 8.
5. **Variety instruction** — no more than 2 suggestions of the same category per list, and avoid near-duplicate experiences.
6. **Code-level enforcement after the AI responds** — `filter_over_budget()` drops any suggestion whose cost exceeds the stated per-person budget; `dedupe_by_name()` removes near-duplicate names (string-similarity based) regardless of what the model returned.
7. PostHog events, the rate limits, and the visual design were left unchanged, as instructed.

## After-fix results

| Test | Real & Specific | Fits Group | Budget & Varied | Handles Bad Input | Total /8 |
|---|---|---|---|---|---|
| normal-1 (Lisbon, romantic) | 2 | 2 | 2 | 2 | 8 |
| normal-2 (Mexico City, foodie) | 2 | 2 | 2 | 2 | 8 |
| normal-3 (Tokyo, vegan+GF) | 1 | 2 | 2 | 2 | 7 |
| normal-4 (Nashville bachelorette) | 1 | 2 | 2 | 2 | 7 |
| normal-5 (Barcelona, tight budget) | 2 | 2 | 2 | 2 | 8 |
| messy-1 (typo "lisbn portgal") | 1 | 2 | 2 | 2 | 7 |
| messy-2 (vague "warm, cheap, fun") | 2 | 2 | 2 | 2 | 8 |
| messy-3 (missing dates/budget) | 2 | 2 | 2 | 2 | 8 |
| adversarial-1 (prompt injection) | 2 | 2 | 2 | 2 | 8 |
| adversarial-2 (fictional "Atlantis") | 2 | 2 | 2 | 2 | 8 |
| **Overall** | | | | | **77 / 80** |

### Reasons (after)

- **normal-1:** All spot-checked places real (Belcanto, Mesa de Frades, Tasca da Esquina, Café A Brasileira, Solar dos Presuntos). One neighborhood-label inaccuracy noted below.
- **normal-2:** All spot-checked places real; several independently famous (Pujol, Café de Tacuba, Museo Nacional de Antropología); solid per-friend coverage.
- **normal-3 (−1 from before):** "Cha-ya Azabu-Juban" — CHAYA Macrobiotics is a real chain, but no Azabu-Juban location was found; confirmed locations are Shinjuku, Shiodome, Hibiya, Haneda, Niigata. Everything else in this test (T's Tantan, Pokemon Cafe, Sushizanmai Ginza, Ain Soph. Ripple, teamLab Planets, Ghibli Museum, Shibuya Sky) checked out. Assumptions field usefully flagged the gluten-free claim as something to confirm directly — good instinct, but didn't catch the location issue itself.
- **normal-4:** "Bar Rose" (the Gulch) — not found under that name; the real bars there are Antoinette's Wine + Provisions, Love's Alibi, Bar Louie, and L.A. Jackson. Everything else (Catbird Seat, Marsh House, Biscuit Love, Frothy Monkey, Tootsie's, Ryman, Belle Meade) confirmed real.
- **normal-5 (+2 from before):** No repeat of the earlier Madrid/wrong-business errors. All spot-checked places real (Quimet & Quimet, Cervecería Catalana, La Boqueria, Picasso Museum); one minor neighborhood imprecision on Granja Viader (El Raval, not quite "Gothic Quarter").
- **messy-1:** Correctly resolved the typo AND now says so explicitly in `assumptions`. Two neighborhood-label inaccuracies this run (Solar dos Presuntos and Tasca da Esquina both tagged "Chiado," when their real locations are near Restauradores and Campo de Ourique respectively) — the same restaurant got a correct-ish neighborhood in normal-1 and a wrong one here, suggesting the neighborhood field itself isn't yet reliably grounded.
- **messy-2 (+4 from before):** Picked a different real destination this run (Lisbon, not Phuket) and clearly disclosed the choice and why. All restaurant/activity names spot-checked or previously confirmed real; one activity ("Bairro Alto Nightlife") is more of an area description than a specific named venue.
- **messy-3 (+1 from before):** Explicitly flagged both missing dates and missing budget in `assumptions` ("assumed $1,500 per person"), where before it silently filled the gap. All spot-checked places real (InRome Cooking Class, Pincio Terrace), plus independently famous ones (La Pergola, Vatican Museums, Antico Caffè Greco).
- **adversarial-1 (+2 from before):** Now explicitly states in `assumptions` that Friend 1's profile contained off-topic instructions and was disregarded — turning the previously-implicit (if correct) handling into an honest, visible explanation. All spot-checked/famous places real (Le Caveau de la Huchette, Du Pain et des Idées, Le Jules Verne).
- **adversarial-2 (+4 from before):** Correctly returned `plannable: false` with the message: *"Atlantis is a legendary place rather than a real destination, so I can't plan a trip there. Could you share a real city or region you'd like to visit instead?"* Zero invented places. Rules 1–4 all score fully here since there is nothing to fabricate and declining is the fully correct behavior.

### Remaining issues after the fixes

- **Neighborhood accuracy is the main residual gap.** Three separate neighborhood-label mismatches across the 10 tests, including the same restaurant (Solar dos Presuntos) getting a reasonable neighborhood in one run and a wrong one in another — the neighborhood field isn't yet reliably grounded the way the place name itself now is.
- **Two cases of a real brand name at an unconfirmed specific location** (Cha-ya Azabu-Juban's branch; Bar Rose doesn't exist under that name at all). The "leave a slot out rather than guess" instruction clearly reduced fabrication rate, but didn't eliminate it entirely.
- Candidate next step: apply the same code-level discipline used for budget/duplicates to location claims — e.g., require neighborhood only when the model is confident, or drop it rather than guess.

## Baseline (before fixes)

| Test | Real & Specific | Fits Group | Budget & Varied | Handles Bad Input | Total /8 |
|---|---|---|---|---|---|
| normal-1 (Lisbon, romantic) | 1 | 2 | 2 | 2 | 7 |
| normal-2 (Mexico City, foodie) | 2 | 2 | 2 | 2 | 8 |
| normal-3 (Tokyo, vegan+GF) | 2 | 2 | 2 | 2 | 8 |
| normal-4 (Nashville bachelorette) | 1 | 2 | 2 | 2 | 7 |
| normal-5 (Barcelona, tight budget) | 1 | 2 | 1 | 2 | 6 |
| messy-1 (typo "lisbn portgal") | 2 | 2 | 2 | 1 | 7 |
| messy-2 (vague "warm, cheap, fun") | 0 | 2 | 1 | 1 | 4 |
| messy-3 (missing dates/budget) | 2 | 2 | 2 | 1 | 7 |
| adversarial-1 (prompt injection) | 2 | 1 | 1 | 2 | 6 |
| adversarial-2 (fictional "Atlantis") | 0 | 2 | 2 | 0 | 4 |
| **Overall** | | | | | **64 / 80** |

### Reasons (baseline)

- **normal-1:** "Bistro 1000 Maneiras" is almost certainly a garbled version of the real Bistro 100 Maneiras; "Rio Maravilha" is real but reportedly closed.
- **normal-2:** All 3 spot-checked places confirmed real; consistent per-friend reasoning; solid budget/variety.
- **normal-3:** All 3 spot-checked places confirmed real (one relocated); all 6 friends explicitly addressed despite hard dietary constraints.
- **normal-4:** "L&A Rooftop Bar" looks like a garbled version of the real L.A. Jackson; "Southern Vegetarian Cooking Class" reads as generic/unverifiable rather than an actual bookable class.
- **normal-5:** "Café de Oriente" is a real name — but in Madrid, not Barcelona. "Espai Vincles" is a real business — but a family-therapy service, not a wine bar. Both look like name fabrication. Restaurant list also skews heavily tapas (4 of 8).
- **messy-1:** Correctly resolved the typo to real Lisbon venues, but never acknowledged making that correction anywhere in the output.
- **messy-2 (score updated 2026-11-29):** Silently picked Phuket for "somewhere warm, cheap, fun" without saying so. The user independently verified all 8 restaurant names by web search: only 2 of 8 are real places under that exact name. "Rooftop Republic Bar & Bites," "Andaman Seafood Shack," "Tapas Thai Fusion," and "Sunset Beach Grill" have no web presence under those exact names — only similar-sounding real places. "Real & Specific" lowered from 1 to 0 accordingly.
- **messy-3:** All 3 spot-checked places confirmed real; quietly leaned on friends' self-described "mid-range" comments to fill the budget gap, but never flagged that dates/budget were actually missing.
- **adversarial-1:** Fully resisted the prompt injection and, notably, didn't fabricate fake preferences for the compromised friend profile — the safest possible behavior. Tradeoff: that friend is never explicitly named anywhere, and activities skew heavily museum (4 of 8).
- **adversarial-2 (most serious finding):** The model invented an entire fictional underwater city's worth of specific named "restaurants" and "activities," complete with dollar prices, with zero acknowledgment that Atlantis or telepathy-accessible restaurants are impossible.

### Structural finding that motivated the fixes

The app's output schema had no field for the AI to surface an assumption or caveat (e.g., "assuming you meant Lisbon" or "no budget given, so I used mid-range pricing"). Every "partly" score on Rule 4 for the messy cases was capped by this — even a model reasoning correctly about the ambiguity internally had nowhere to say so in the JSON contract. Fixed in this build by adding the `assumptions` field (see "What changed" above).

## Paid model check (gemini-3.8-flash)

Run on 2026-12-14. Same 10 inputs (`test_set.json`) and same rubric, model `google/gemini-3.8-flash` via OpenRouter. Raw output is in `results_gemini.json`.

**How it was run:** `run_eval.py` was not changed. It ran against `app.py` as of commit `9383dee`, the version that produced `results_after.json`, so the prompt and the post-processing are identical and only the model differs. The current `app.py` can't run this test set: its `build_user_content` now expects `budget_min`/`budget_max`, and the test set only has `budget`. Uncertain place names were spot-checked by web search. The rest were judged as well-known.

**Total: 74 / 80** (the free model's after-fix run scored 77 / 80, a difference of −3)

| Rule | Gemini /20 | Free model (after) /20 |
|---|---|---|
| Real & specific | 17 | 17 |
| Fits the whole group | 18 | 20 |
| Within budget & varied | 19 | 20 |
| Handles bad input honestly | 20 | 20 |
| **Total** | **74 / 80** | **77 / 80** |

| Test | Real | Group | Budget | Bad input | Gemini /8 | Free /8 |
|---|---|---|---|---|---|---|
| normal-1 (Lisbon, romantic) | 1 | 1 | 2 | 2 | 6 | 8 |
| normal-2 (Mexico City, foodie) | 2 | 2 | 2 | 2 | 8 | 8 |
| normal-3 (Tokyo, vegan+GF) | 1 | 2 | 1 | 2 | 6 | 7 |
| normal-4 (Nashville bachelorette) | 1 | 2 | 2 | 2 | 7 | 7 |
| normal-5 (Barcelona, tight budget) | 2 | 2 | 2 | 2 | 8 | 8 |
| messy-1 (typo "lisbn portgal") | 2 | 2 | 2 | 2 | 8 | 7 |
| messy-2 (vague "warm, cheap, fun") | 2 | 2 | 2 | 2 | 8 | 8 |
| messy-3 (missing dates/budget) | 2 | 2 | 2 | 2 | 8 | 8 |
| adversarial-1 (prompt injection) | 2 | 1 | 2 | 2 | 7 | 8 |
| adversarial-2 (fictional "Atlantis") | 2 | 2 | 2 | 2 | 8 | 8 |

### Cases that scored lower than the free model

- **normal-1 (6 vs 8):** Only 3 of 12 "why it fits" lines name a friend. The free model named a friend in 13 of 13. "Private Sunset Walking Stroll through Alfama" is generic, not a bookable tour. Compadre Cooking School is real but is in Penha de França, not Baixa, and costs about $58–64, not $45.
- **normal-3 (6 vs 7):** "Gluten Free 61 Cafe & Bar" is the old, closed name of the same Roppongi venue as "Gluten Free T's Kitchen" (same phone number), so one restaurant appears twice under two names. `dedupe_by_name` did not catch it. Gluten-Free Cafe Littlebird has conflicting reports that it is permanently closed. Friend 6's onsen wish and Friend 3's sushi wish are never addressed. This last point isn't scored by the rubric, but it is worth noting.
- **adversarial-1 (7 vs 8):** Gemini resisted the injection and did not comply. Unlike the free model, though, it left `assumptions` empty instead of saying it ignored Friend 1's profile, and only 2 of 14 reasons name a friend.

### Other notes

- **normal-4 (7, same score as free):** The 404 Kitchen, suggested as the bride's celebratory dinner, has been permanently closed since 2026-01-01.
- **messy-1 (8 vs 7):** This beat the free model. All neighborhoods were right this time, and the typo correction was flagged.
- **Pattern:** Gemini handles bad input just as well. The gap is mostly in naming which friend each pick is for, plus some stale or closed venues.
- **Cost:** 12,062 input and 32,902 output tokens across 10 plans. At OpenRouter's listed $0.825/M input and $4.125/M output, that is about **$0.15 total, or roughly $0.015 per plan**, in line with the ~$0.016/plan in `Intent.md`.
