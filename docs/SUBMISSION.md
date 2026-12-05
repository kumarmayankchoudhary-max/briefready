# Round 2 submission notes

## Links
- Working project: https://briefready-five-delta.vercel.app
- Repository: https://github.com/kumarmayankchoudhary-max/briefready
- Updated project PDF: `docs/BriefReady_Round2_Project_Document.pdf` (extends the Round 1 plan; sections 1 to 7 of that plan still apply where not amended)

## Completed features
- Paste input (6,000-character cap), example loader, clear
- Original text panel with highlights; click a highlight to jump to its point
- Rules engine: deliverables, features, dates, budgets, platforms, revisions, definition of done, approver, design references, client responsibilities, vague terms
- Labels STATED (always "not approved"), UNCLEAR, MISSING with the client's quote and surrounding sentence
- Quote verifier (whitespace, case, smart quotes) and visible "dropped points" notice
- Cue checker: negation, hedge, condition, past project, third party
- Proposed (review) state, Accept, Accept all, edit, delete
- Quote-backed relabel to STATED; otherwise "User assumption, to confirm"
- 12 decision slots, computed Missing, N/A dismissal, P3 slots collapsed
- Editable deliverables checklist with nested parts
- Editable draft brief with provenance tags and "Rebuild from points"
- Questions: P1 to P3, at most five P1, options as tick boxes, wrapping text areas, removable, Copy P1 only / Copy all
- Non-English and email/phone/key warnings
- Accessible basics: text plus icon status, keyboard-focusable highlight marks, focus retention after Accept/Delete, light and dark themes, mobile layout
- 51 automated tests: frontend logic (13 edge and injection cases, false-positive and UI guards, parity checks, AI points through the trust gate, privacy checks) and backend with a mocked provider; CI
- Opt-in AI mode: `/api/propose`, `/api/health`, opt-in notice, sensitive-data confirmation, rate limit, timeout, one retry, `invalid_model` surfacing, rules-only fallback banner (demo replay button hidden unless `?demo=1`)
- `vercel.json` with output directory, function timeout and security headers (CSP without `unsafe-inline`, nosniff, no-referrer, frame denial)
- 32-request golden set with a runnable evaluation harness (`npm run eval`)
- Empty-paste and over-limit notices; instruction-like text, proposal-date and clause-scoped cue checks; romanised-Hindi language banner

## Technology and implementation
Frontend: static HTML, CSS and vanilla JavaScript in `public/` (no build step, no inline handlers, strict CSP). Backend: two dependency-free Node serverless functions in `api/` with shared logic in `lib/`, deployed on Vercel via `vercel.json`. State lives in one in-memory object in the browser. Rules are ordered regex passes with overlap removal; the same verifier checks rule points and AI points. The AI route asks the model for strict JSON, validates it, verifies quotes server-side, and the browser verifies them again. Generators are pure functions of accepted points. Tests load the real frontend script in a Node `vm` and test the backend with a mocked provider.

## Changes from the Round 1 plan
| Plan | Now | Why |
| --- | --- | --- |
| Next.js, TypeScript, Tailwind, stateless server route | Static HTML, CSS, and vanilla JS in `public/` (no build step) | The core flow needs no server; keeping `public/app.js` unbundled is easy for judges to open and audit |
| Opt-in AI mode with Claude Haiku 5.5 | **Built, never run against the real model.** `/api/propose` with adaptive thinking (`low` effort), strict validation, retry, timeout, `invalid_model` error, and fallback; tested with a mocked provider | Needs your API key on Vercel; check the model ID first |
| Rate limiting, key handling, Upstash/WAF | Built: per-instance counter, optional Upstash counter, key only in environment variables. Add a Vercel WAF rule | Memory counters are per instance |
| Download as Markdown/text | Not built (copy only) | Was the first planned cut |
| Request-type picker | Not built | Stretch item |
| Zod schemas, property tests, 15-request spot set, Playwright | 32-request golden set and 51 example-based tests | Property tests and Playwright move to Round 3 |
| User testing on 7 December | **No results claimed.** Add real tester notes here only after sessions happen | Honesty rule from the plan |

## Three improvements for Round 3
1. **Client-reply loop.** Paste the client's answers; BriefReady re-reviews, moves resolved points to Stated with new quotes, and shows what changed since the last draft.
2. **Reliability harness and live AI evaluation.** A 30-request regression set in CI with a published pass rate, a second labeller, messy-paste handling (email threads, chat exports), and a measured quote-verification pass rate for the real model on the golden set.
3. **Client-ready question sheet and accessible export.** A one-page plain-language sheet with tick-box options, Markdown and print export of the brief, and a keyboard and screen-reader pass.

## Known limitations
- AI mode has never been run against the real model
- English only; regex rules miss phrasings they do not know
- Relabel needs a phrase from the original; negation is detected only shortly before the phrase
- Jokes and sarcasm are not detected; the sentence in context and your review are the control
- Directly edited brief text is yours, not client-stated, and is replaced if you rebuild
