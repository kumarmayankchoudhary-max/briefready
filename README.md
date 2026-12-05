# BriefReady

**Live demo:** https://briefready-five-delta.vercel.app — **One pasted client request in. An honest, editable brief out.**

## What it does / Try it
1. Open https://briefready-five-delta.vercel.app (or run `npm start` locally at `http://localhost:3000`).
2. Click **Load example** (or paste any messy client email/chat) and press **Review request**.
3. Inspect every extracted point alongside its exact quote, accept or edit what belongs, and copy the checklist, draft brief, or P1 client questions.
4. Default mode runs 100% in your browser with zero uploads; optional AI mode (when `ANTHROPIC_API_KEY` is set) routes through the same quote-verification trust gate.

CodeCrafters India 2026, Round 2 entry. Team **Git Happens** (solo: Mayank Kumar Choudhary).

## The rule

Nothing appears as fact unless the client's own words say so.

| Label | Meaning |
| --- | --- |
| STATED | Said explicitly and specifically, with the client's quote. **Not client-approved.** |
| UNCLEAR | Something was said but cannot be acted on ("simple", "ASAP", "Budget is flexible"). |
| MISSING | A decision the request never settles. Computed from a fixed list of 12 decision slots. |

Every brief line carries one tag: `client-stated`, `your edit` or `to confirm`. Edits and assumptions can never be tagged `client-stated`.

## Project layout

```
public/            FRONTEND (static, no build step)
  index.html       markup
  styles.css       light and dark themes, mobile first
  app.js           rules engine, quote verifier, cue checker, review UI, generators, opt-in AI client
api/               BACKEND (Vercel serverless functions, no dependencies)
  propose.js       POST /api/propose  -> quoted candidate points from the model
  health.js        GET  /api/health   -> { ok, ai } so the page knows whether to offer AI mode
lib/
  propose.js       prompt, strict schema validation, quote verification, provider call, retry
  ratelimit.js     per-IP counter (memory, or Upstash Redis if configured)
vercel.json        output directory, function timeout, security headers incl. CSP
.env.example       environment variables
tests/             logic.test.js (frontend), api.test.js (backend, mocked provider)
eval/              golden set (22 requests), evaluation harness, tester-log tooling
docs/              Round 2 project PDF, evaluation notes, submission notes
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. On vercel.com choose **Add New, Project**, import the repository.
3. Framework preset: **Other**. Leave Build Command empty. `vercel.json` already sets the output directory to `public`.
4. Under **Environment Variables** add `ANTHROPIC_API_KEY` (optional: `ANTHROPIC_MODEL`, `AI_RATE_LIMIT`, `AI_RATE_WINDOW_SEC`, `AI_TIMEOUT_MS`, and `UPSTASH_REDIS_REST_URL` plus `UPSTASH_REDIS_REST_TOKEN`; see `.env.example`).
5. Press **Deploy**. Put the resulting `https://<project>.vercel.app` link in your submission.

Without `ANTHROPIC_API_KEY` the site still works fully in rules-only mode and the AI option stays hidden.

Before you enable AI mode:
- Set a **spending cap** at the model provider.
- Check the model ID in the provider's documentation (`ANTHROPIC_MODEL`, default `claude-haiku-5-5`).
- Add a **Vercel WAF rate-limit rule** for `/api/propose`. The built-in counter is per serverless instance, so it is a best-effort guard unless you set the Upstash variables.

CLI alternative: `npx vercel` for a preview, `npx vercel --prod` for production.

## Run locally

```bash
npm start      # static frontend only (rules-only mode): http://localhost:3000
npm run dev    # frontend + API through the Vercel CLI; put your key in .env.local
npm test       # 51 tests
npm run eval   # golden-set evaluation (32 requests)
```

## How it works

1. **Scan.** Regex rules in the browser find deliverables, features, dates, budgets, platforms, responsibilities and vague terms.
2. **Opt-in AI.** If the user ticks the box, the page sends the text to `/api/propose`, which asks the model for points as strict JSON, each with an exact quote, a slot and a polarity. The server drops any point whose quote is not in the text and discards invalid output.
3. **Verify (trust gate).** The browser checks every point again. Quotes not found are dropped and counted ("1 proposed point dropped: the quote is not in your text").
4. **Cue check.** Negation, hedges, conditions, past projects, third parties and instruction-like text stop a point from being STATED. A model polarity other than `requested` does the same.
5. **Review.** Every point starts as Proposed. The user accepts, edits or deletes. Relabelling to STATED needs a phrase found in the original, otherwise the point becomes "User assumption, to confirm".
6. **Generate.** The checklist, brief and questions are assembled by code from accepted points only. At most five P1 questions.

Failure behaviour: bad JSON, timeout (10 s, no retry), 429 or 5xx (one retry), rate limit, missing key, or a network error all end in the banner "The AI step did not run (reason). This is the rules-only review." and the rules-only points stay on screen.

## API

`POST /api/propose` with `{ "text": string, "acknowledged"?: boolean }`

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ points, dropped, invalid, model }` | success; `points` carry `quote, at, label, slot, polarity` |
| 400 | `{ error: "empty" \| "too_long" }` | blank text or over 6,000 characters |
| 422 | `{ error: "sensitive_data" }` | email, phone-like or key-like text without `acknowledged: true` |
| 429 | `{ error: "rate_limited", fallback: true }` | per-IP limit reached |
| 502 / 504 | `{ error: "bad_output" \| "provider_error" \| "timeout", fallback: true }` | provider problems |
| 503 | `{ error: "ai_unconfigured", fallback: true }` | no API key |

The route is stateless. It never stores or logs request text or model output (a test checks this) and replies with `Cache-Control: no-store`.

## Privacy and security

- No accounts, no database, no analytics, no cookies, no browser storage.
- Rules-only mode sends nothing. AI mode is opt-in, names its provider on screen, and warns before sending text that looks like an email, phone number or key.
- `vercel.json` sets a Content-Security-Policy (same-origin scripts and connections only), `nosniff`, `no-referrer`, a Permissions-Policy and `X-Frame-Options: DENY`. The frontend has no inline event handlers.
- Pasted text is always escaped before display. The model is told the request is untrusted data; its output is schema-validated and quote-verified; it has no tools.
- The provider controls its own retention. Check its current terms before enabling AI mode.

## Tests and evaluation

```bash
npm test
npm run eval
```

51 tests: frontend logic run in a Node `vm` (quote faithfulness, trust gate, cues, provenance, 13 edge and injection cases, false-positive and UI guards, AI points through the gate, privacy checks, frontend/backend parity) and backend tests with a **mocked provider** (validation, retries, timeout, invalid model error, rate limit, sensitive data including `sk-ant-api03-`/`sk-proj-`, injection, no logging of text). **The AI path has never been run against the real model**, so its quality and quote-pass rate are unmeasured.

`npm run eval` runs the rules engine over 32 labelled synthetic requests (15 spot, 7 original regression `R01`–`R07`, and 10 unseen regression `R08`–`R17`). Numbers, caveats and what is not measured: [`docs/EVALUATION.md`](docs/EVALUATION.md). Full Round 2 document (screens, threat model, risk register, demo script; still reflects earlier 46-test / 22-request counts): [`docs/BriefReady_Round2_Project_Document.pdf`](docs/BriefReady_Round2_Project_Document.pdf).

## Disclosures

- **AI tools:** this Round 2 build, including code, tests and the golden set, was written with Claude (Anthropic) as a coding assistant; the author reviews and owns the result. The product's optional AI mode calls Anthropic's API.
- Sample requests are written by the team and contain no real client data.
- No dependencies at runtime. Dev tooling is the Node built-in test runner.

## Known limitations

- English only; regex rules miss phrasings they do not know (`"Payments via Razorpay"`, `"4 blog articles"`).
- **Sarcasm / tone:** `"Sure, build us Facebook for ₹5,000 by tomorrow"` is treated literally and tagged `STATED`.
- **Quotes split across sentences:** `"We need a website. It should have a blog."` does not merge across the period into a single quote.
- **Unlisted third-party / mixed-language cues:** `"My co-founder suggested Wix"` (`R13`) or English nouns inside Hinglish (`"ek website chahiye"`, `R16`) can still be tagged `STATED`.
- Evaluation set has 32 synthetic requests (17 regression, 15 spot) and one labeller; no tester sessions yet, so no usability numbers are claimed. Full list in [`docs/SUBMISSION.md`](docs/SUBMISSION.md).

MIT licence. Draft for your review. Not a contract or legal advice.
