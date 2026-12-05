# Evaluation

Everything here is reproducible: `npm test` and `npm run eval`.

## Golden set
`eval/golden.json`: 32 synthetic requests (no real client data). 15 are the **spot set** (`"set": "spot"`), 7 are the original **regression set** (`R01`–`R07`), and 10 (`R08`–`R17`) are **unseen regression** requests added afterwards without tuning rules to them. Each records expected Stated phrases and slots, Unclear phrases, P1 gaps, exclusions, must-not-be-Stated phrases, N/A slots and whether the language banner should show.

Caveats: labels were drafted with an AI assistant and have one labeller. Audit them. Rules were tuned on spot-set failures and later updated for the 6 unclear misses (`before the end of March`, `before the summer`, `the shop`, `friendly` from `R04`, `easy to use` and `all the usual features` from `R07` — all genuine rules gaps). Because phrases from `R04` and `R07` informed those rules, **only `R08`–`R17` are strictly unseen**. In `R01`, `"Android"` was added to the expected `platform` labels after verifying the engine tagged it accurately (a label fix, not a rules change).

## Metrics (leading with the regression set; R08–R17 strictly unseen)
| Metric | Regression (`R01`–`R17`, 17; `R08`–`R17` unseen) | Spot (15, tuned) | All 32 |
| --- | --- | --- | --- |
| False-Stated | 2/58 (3.4%: `R13` co-founder cue, `R16` Hinglish) | 0/39 (0%) | 2/97 (2.1%) |
| Stated recall | 54/64 (84.4%) | 34/40 (85.0%) | 88/104 (84.6%) |
| Unclear recall (target 90%) | 20/21 (95.2%) | 19/19 (100%) | 39/40 (97.5%) |
| P1 gap recall | 42/44 (95.5%) | 48/48 (100%) | 90/92 (97.8%, 8 extra Missing slots) |
| Mixed-language banner | 1/1 | 2/2 | 3/3 |

Time to usable brief, question send rate and edit rate are **not measured**: no tester sessions have taken place. Record real sessions in `eval/tester-log.csv` (copy `eval/tester-log-template.csv`) and run `npm run testers`.

## Trust-gate fixtures
`eval/run.js` replays 6 authored candidate points (3 invented, 3 real with whitespace, case or smart-quote differences) through the verifier: 6/6 correct. This tests the gate, not a model: AI mode has not been run against the real model.

## Re-running
```bash
npm test             # 51 tests (frontend and backend)
npm run eval         # all 32 requests, table and details
node eval/run.js --set regression
node eval/run.js --set spot
npm run eval:json    # writes eval/results.json
```
