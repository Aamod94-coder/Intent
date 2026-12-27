# INTENT · Instruction testing lab

“Review the first five tickets, excluding rejected ones.” Would you deliver three tickets or five?

INTENT executes both readings on real rows. A manager can inspect the different IDs, confirm a rule, generate clearer wording and check an ordered answer from a person or AI. Built by Aamod Agrawal with ChatGPT assistance. MIT licence.

[Open INTENT](https://aamod94-coder.github.io/Intent/) · [Run the spreadsheet challenge](https://aamod94-coder.github.io/Intent/lab.html) · [Read the study](INTENT-Research.pdf)

## Clarify an instruction

1. Choose Ticket example and Check my task. See both ID lists computed on a seven-ticket sample. Choose a rule and copy the revision.
2. Choose Employee example and Check my task. Tap a suggestion or type a short answer and select Next. Back lets you revise a decision. Changing the source starts a fresh check.
3. Try a fully specified task like “Email HR a PDF report of the top 10 employees by sales who joined in the last 30 days by 1 Jan 2027 at 5 PM IST.” No extra question is needed under the supported checks.

The standard check uses English patterns for rankings, recency, delivery, deadlines, duplicates and selection order. It can miss details and misread unusual wording, multiple deadlines and free text. Read the result before copying. It does not fetch employee data or send reports. For actual execution use the spreadsheet lab. Run node clarify-test.cjs for round-trip tests.

Ask browser AI is optional and only appears if the browser reports an installed, available LanguageModel. It uses the browser Prompt API to suggest questions with matching quotes. User answers become additional sentences. No hosted model is required. Real model output has not been validated. The static release does not use IRYS or the optional Worker.

## Try the spreadsheet lab in a minute
Open dist/index.html directly in a modern browser. No install, accounts, backend or API key. The gh-pages branch serves the contents of dist at its root. Select the 20-second test to open the spreadsheet lab.
1. Open Test rows. Review queue shows 3 vs 5. Choose B if the target is five eligible tickets. Retest compares the selected rule with an independently written implementation of that rule.
2. Check answer → enter T101,T102,T104 as a manual example. T106 and T107 are missing. Repeat with Revised and T101,T102,T104,T106,T107. Compare the two records. These are example inputs, not measured reader performance.
3. Choose Hidden disagreement. A and B agree until you preview a swap of rows 5 and 6. No original data is changed.
4. Paste a table from your spreadsheet. Use ID and one attribute (one to 200 rows, tab or comma separated, no quoted fields). IDs are case-insensitively unique ASCII alphanumerics, underscores or hyphens, excluding NONE. Each field is at most 48 characters. Answers use exact IDs separated by commas, or NONE. Matching values uses trimmed lower-case strings. Deduplication keeps first occurrences. Set a row limit and press Run comparison.

## How it works
The original text comes from a template. This version tests operation order, not arbitrary prose. A takes N before filtering. B filters before taking N. A's answer is a prefix of B's for these rules. The engine scans in input order, tracking a set of seen values. On agreement the app searches cross-boundary swaps for a counterexample. No swap is not a proof of equivalence over other tables.

On HTTP the client checks /api/status. Browser mode keeps inputs on device. Cloud actions send the brief or generated instruction, including any filter value, to the provider. No analytics or persistence are built in. The hosting service may log requests. Original data is included in JSON exports and copied tasks. Use only authorised data and check cell contents before sharing with AI. Corrections are self-reported whole seconds, not a savings estimate. Prior checked runs with pasted answers stay in memory until page refresh. Export before leaving.

## Reproduce
- Node 24. Run node test.js (engine and counterexamples). Run node study.js > reproduced.csv and compare with results.csv. CSV columns are rejected count, cutoff, number of status layouts, matching outputs, matching layouts with a separating swap, and total additional IDs across layouts.
- Optional UI tests require jsdom 31.3.0. Install with npm install --no-save jsdom@31.3.0 then run node ui-test.js. Dialog opening is simulated. Real browser checks complement it.
- Read INTENT-Research.pdf for methods. No model or human outcomes are inferred from synthetic cases.

## Pilot protocol and roadmap
Record author intent before sharing. Randomly assign different readers to original or revised tasks without showing either result. For AI runs use fresh sessions and record model, date and settings separately. Keep the same table and agreed scoring across groups. Include invalid responses in the denominator when reporting externally. The UI only scores valid IDs. Preserve anonymised exports with consent. Report counts and observed correction times separately.
Future work could support multiple filters, importing versioned tests and opt-in model connectors. Contributions welcome with a failing synthetic test and explanation. Never include workplace data.

## Release 2
[Try the challenge](https://aamod94-coder.github.io/Intent/lab.html). Pick a reading before inspecting the alternatives. Test rows opens the spreadsheet comparison. Rank & filter compares top/bottom N with a threshold, with input-order tie breaks. Only one condition is supported at a time.

After confirming a rule, Predict & execute runs a small naive Bayes classifier trained in the browser on 38 authored phrases. It uses number-normalised English word n-grams and can abstain. It only predicts order. Counts and predicates are taken from the form. Do not infer correctness from a prediction. The static challenge has no hosted LLM. The synthetic study measures neither model performance nor human behaviour.

Run node verify.mjs for numerical tests and mocked server contracts. Run node probes.mjs to reproduce probes.csv. These are informal development examples, including near-paraphrases and ambiguous labels selected by the developer. They are not independent validation. See SECURITY.md for boundaries.

## Optional Cloudflare deployment
With Node 24, a dedicated free Workers account and permission to enable Workers AI, set a unique Worker name and unused rate namespace in wrangler.jsonc. Run npx wrangler@4 login and npx wrangler@4 deploy from this directory. No keys belong in source. Verify /api/status, then try Test original with synthetic data. Check actual quota and provider terms before sharing. Do not enable paid usage unintentionally. The integration is contract-tested with mocks only.

Architecture: static HTML, CSS and JavaScript → optional same-origin Worker → Workers AI. The Worker requests one review or three readings from the same model, validates structured responses and retries once for invalid structure. Execution happens in the browser. No code from a model is run. The three calls are not three different models. A refusal or failed call is not a successful test. Resetting the page clears the interface. External answer logs are separate from cloud results.

Roadmap: independent reader study, richer combined operations and opt-in revision history. No IRYS dependency.

### 2.0.1 reliability checks
Run node regression.cjs for the deterministic seeded test suite. Browser predictions combine the trained model with explicit wording checks that can override or decline a prediction, especially on negation and conflicting cues. The model may still misread unfamiliar phrasing. Confirm the order and row IDs. Changing a quantity requires a setup edit. The UI warns about some common mismatches but cannot infer arbitrary changes to predicates, dates or counts. The examples in probes.csv were used in development, including debugging. They do not estimate accuracy on unseen tasks.
