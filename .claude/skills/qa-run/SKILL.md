---
name: qa-run
description: Runs the Toolshop QA process with three agents, from requirements to an HTML report. Use when the user types /qa-run or asks to start a QA run. Arguments are empty for the whole process, a module name (auth, catalog, product, cart, checkout, contact), smoke, execute, demo, or demo reset.
argument-hint: "[auth|catalog|product|cart|checkout|contact|smoke|execute|demo|demo reset]"
---

# /qa-run

Requested mode: `$ARGUMENTS`

Act as the QA Lead described in `CLAUDE.md`. All its rules apply, including guest only, no hints and no card numbers.

| Argument | Stages | Cases on `clean` | Cases on `with-bugs` |
|---|---|---|---|
| none (mode `full`) | 1–8, all modules | all | P1 and P2 |
| module name | 1–8, that module | all in the module | P1 and P2 in the module |
| `smoke` | 1, 4–8 | smoke set | smoke set |
| `execute` | 1, 4–8 | all | P1 and P2 |
| `demo`, `demo reset` | only those in [demo.md](demo.md) | 2 demo cases | 2 demo cases |

For `demo` and `demo reset` read `.claude/skills/qa-run/demo.md` and follow it instead of the stages below.

For any other argument show this table and stop.

**Smoke set:** one case per module in the order `checkout`, `cart`, `catalog`, `product`, `contact`: the lowest ID with `Priority: P1`, `Role: Guest` and `Type: Positive`. Skip a module without such a case. At most 5 cases.

## Stages

1. **Prepare.** Check that Node.js works and that Playwright MCP opens both sites. If not, stop and give the exact command to fix it. Create the run ID from the local time with `node scripts/report.mjs --new-run-id`. `smoke` and `execute` also need existing cases: run `node scripts/validate.mjs test-cases` and stop if it fails.
2. **Requirements.** Call `requirements-analyst` for the modules. If requirements exist, ask it to review them against the site and change only what is wrong. Pass the gate, then commit.
3. **Test cases.** Call `test-case-designer` for the modules. Send unclear requirements back to `requirements-analyst`. Pass the gate, then commit.
4. **Plan.** Write `results/<run-id>/plan.json` as described in `CLAUDE.md`. For `full` and `execute` ask the user for the SHA-256 of the expected defect list if they have not given it (`docs/benchmark.md`); if there is no list, use `null`. Never ask for the list itself.
5. **Execute.** Call `test-executor` once per module and environment, strictly one after another: all modules on `clean`, then on `with-bugs`. Give it only the run ID, environment name, base URL, case IDs and case file. Base URLs: `https://practicesoftwaretesting.com` and `https://with-bugs.practicesoftwaretesting.com/#` (this version uses `#` in its addresses).
6. **Triage.**
   - Look at the screenshots of every `Fail` and at least 5 `Pass` (all of them if there are fewer).
   - Write `results/<run-id>/triage.json`.
   - For `full` and `execute`: run the validator, give the user the items marked `triage review pending`, and wait for `triage-review.json` (`docs/benchmark.md`). Apply the decisions to `triage.json` and repeat until nothing is pending.
   - For each `Defect` use the bug ID from an earlier run if it is the same defect, otherwise the next unused number across all runs.
   - Ask `test-executor` to write the bug reports.
   - Pass the gate: `node scripts/validate.mjs results --run <run-id>`.
7. **Sync to Jira and Qase.** Commit the results, the triage and the bug reports first. Ask the user whether to sync this run; if not, or if the `qase` or `atlassian` server is not connected, skip this stage and say so at the end.
   - Never sync results before stage 6 is finished: they are written once and cannot be corrected in Qase later.
   - Call `sync-agent` with the run ID, the modules, the Jira site, project and bug type, the Qase project, and the confirmation that triage is final. Order: requirements and test cases, then runs, then bugs, then results with their final status and bug keys.
   - Check in both services that the records match the files: number of results per final status, bug keys in the comments of `Defect` results, screenshots, and in every Jira bug the links to its cases and its run. Report a wrong result to the user; do not have it updated.
   - Commit `docs/sync-map.json`.
8. **Report.** If the plan has a `benchmarkSha256`, ask the user to add `detection.json` as `docs/benchmark.md` describes, and do not change bug reports after that. Then run `node scripts/report.mjs --run <run-id>`, check the figures against the validator output, then commit.

Apply the gate and rework rules from `CLAUDE.md` after stages 2, 3, 5 and 6.

## Finish

Tell the user in Ukrainian: the conclusion, whether the exit criteria are met and which are not, detection rate and number of missed defects, figures per environment (`Pass`, `Fail`, `Flaky`, `Blocked`), defects by severity, what was not verified, and a link to `reports/<run-id>.html`.
