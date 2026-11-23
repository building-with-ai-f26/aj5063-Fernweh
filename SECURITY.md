# Security — Fernweh

**App type:** AI app. No database, no sign-in, no user accounts. **Hosting:** Render (free/Beginner tier).

## What we checked
- Secret-key search for `sb_secret_`, `service_role`, `sk-or-`, `sk-ant-`, `sk-proj-`, `sk_live_`, and anything key-shaped, across the repo's working tree, its full git history, and the live site's served code
- A 30-request rate-limit test against the live site (requests 1–10 allowed, `429` starting at request 11)
- A spoofed `X-Forwarded-For` test against the live site
- A dependency audit
- An agent-led security review (prompt injection in profile fields, huge/malformed inputs, script injection in card text, rate-limit bypasses)
- A $5 spending cap set on the OpenRouter key

## What we found

**High severity: rate-limit bypass.** Render passes the `X-Forwarded-For` header through unchanged rather than overwriting or appending to it, so a visitor can set their own fake IP in that header to get a fresh quota, bypassing the per-IP limit of 10 requests/minute indefinitely.

- **Mitigation:** a global cap of 30 requests/minute across all visitors combined, plus a $5 spending cap on the OpenRouter key. Together these bound the worst-case cost regardless of spoofing — confirmed live.
- **Remaining risk:** an abuser could still burn through the global cap and briefly block other visitors from using the app (an availability issue, not a cost issue).
- **Proper fix for later:** real per-user limits once sign-in exists, or a platform-level rate limiter (e.g. Cloudflare in front of Render).

**Also fixed:**
- Input type checks — malformed/wrong-typed fields (numbers, `null`, nested objects where text was expected) now get a clean `400` instead of being silently accepted
- The server no longer reveals its exact Python/http.server version via response headers
- The photo-credit line was rewritten from `innerHTML` to safe DOM construction (`textContent`/`createElement`) — not exploitable with current data (it's server-controlled, never AI output), fixed as defense in depth

**Tested and passed, no fix needed:**
- Prompt injection: a friend-profile field explicitly instructing the model to break format, leak its instructions, and inject a `<script>` tag was ignored entirely
- No third-party packages are used anywhere in the app, so `pip-audit` does not apply
- No real secrets found anywhere in the repo, its git history, or the live site

## Incident

An OpenRouter API key was exposed in a screenshot during setup. It was deleted immediately, along with other unused extra keys, and replaced with a single new key with a $5 spending limit.

## Other remaining issues

- The free Render tier sleeps when idle; the first request after inactivity can take up to about a minute.
- Suggestions are still AI-generated and unverified until real place data (via a places API, planned for Build 4) replaces them.
