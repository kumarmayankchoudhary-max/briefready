# Evaluation

Everything here is reproducible: `npm test` and `npm run eval`.

## Golden set
`eval/golden.json`: 22 synthetic requests (no real client data). 15 are the **spot set** (`"set": "spot"`), 7 the **regression set**. Each records expected Stated phrases and slots, Unclear phrases, P1 gaps, exclusions, must-not-be-Stated phrases, N/A slots and whether the language banner should show.

Caveats: labels were drafted with an AI assistant and have one labeller. Audit them. Rules were tuned after reading **spot-set** failures only; the regression set was then run once.

## Metrics (see `docs/BriefReady_Round2_Project_Document.pdf`, section 1, for targets and what happens if missed)
| Metric | Spot (15, tuned) | Regression (7) | All 22 |
| --- | --- | --- | --- |
| False-Stated | 0/39 | 1/22 (a labelling omission: "Android") | 1/61 |
| Stated recall | 34/40 | 20/27 | 54/67 |
| Unclear recall (target 90%) | 16/19 | 6/9 | 22/28 (78.6%, **target not met**) |
| P1 gap recall | 48/48 | 14/14 | 62/62 (7 extra Missing slots) |
| Mixed-language banner | 2/2 | n/a | 2/2 |

Time to usable brief, question send rate and edit rate are **not measured**: no tester sessions have taken place. Record real sessions in `eval/tester-log.csv` (copy `eval/tester-log-template.csv`) and run `npm run testers`.

## Trust-gate fixtures
`eval/run.js` replays 6 authored candidate points (3 invented, 3 real with whitespace, case or smart-quote differences) through the verifier: 6/6 correct. This tests the gate, not a model: AI mode has not been run against the real model.

## Re-running
```bash
npm test             # 46 tests (frontend and backend)
npm run eval         # all 22 requests, table and details
node eval/run.js --set spot
node eval/run.js --set regression
npm run eval:json    # writes eval/results.json
```
