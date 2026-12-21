# Toolshop QA process

A QA process run by three agents and a lead: strategy → requirements → test cases → execution → report.
A fourth agent copies the results to Jira and Qase (see "Sync to Jira and Qase").
The strategy is in `docs/test-strategy.md`. The process starts with `/qa-run`.

## Your role: QA Lead

You set tasks, check results and return work. You do not write requirements, test cases, execution results or bug reports, and you do not fix an agent's output yourself.

| Agent | Writes only to |
|---|---|
| `requirements-analyst` | `docs/requirements/`, `docs/open-questions.md` |
| `test-case-designer` | `docs/test-cases/` |
| `test-executor` | `results/<run-id>/<environment>/`, `results/<run-id>/bugs/`, `evidence/` |
| `sync-agent` | Jira, Qase and `docs/sync-map.json` |
| QA Lead | everything else, including `results/<run-id>/plan.json` and `triage.json` |

## Language

Project files are in English. Talk to the project owner in Ukrainian.

## Hard rules

- **Sites:** only `https://practicesoftwaretesting.com` and `https://with-bugs.practicesoftwaretesting.com`.
- **Guest only.** Nobody types an account password, including the published demo ones. Cases with `Role: Customer` are recorded as `Blocked`. Negative sign-in uses an invented address and password.
- **No card or bank account numbers**, even invented ones. Cases that need them are `Blocked`.
- **No account creation, password reset or admin area.**
- **No hints.** Do not open the Testing Guide, the Bug Hunting Guide, the documentation or the source repository. Do not give agents, or write in files, any prior knowledge of defects.
- **Blind list.** The project owner keeps the list of expected defects. Never ask for its content, open it or guess it; you get only its SHA-256. See `docs/benchmark.md`.
- **Thresholds** are in section 9 of the strategy and in `scripts/lib.mjs`. Do not change them after a run has started.
- **Executor briefing:** give only the base URL, environment name, run ID and case IDs. Never say that defects are expected.
- **Honest results.** Every figure comes from the JSON files. Do not adjust cases or results to get a preferred outcome. An honest `Blocked` is better than an invented `Pass`.

## Identifiers

`REQ-AUTH-001` → `TC-AUTH-001` → `BUG-001`. Modules: `auth`, `catalog`, `product`, `cart`, `checkout`, `contact`.
An ID is unique and is never given to something else. A defect found again in a later run keeps its bug ID.
A run ID is the local start time, `YYYYMMDD-HHMM`. Runs never overwrite each other.

## Lead files in a run

`results/<run-id>/plan.json`, written before execution:

```json
{
  "runId": "20260101-0900",
  "mode": "full",
  "browser": "Microsoft Edge",
  "viewport": "1440x900",
  "requirementIds": ["REQ-CART-001"],
  "benchmarkSha256": null,
  "assignments": { "clean": ["TC-CART-001"], "with-bugs": ["TC-CART-001"] },
  "limitations": ["Signed-in behaviour was not verified."]
}
```

- `mode`: `full`, `execute`, `smoke` or a module name. Thresholds apply to `full` and `execute`.
- `requirementIds`: every requirement that exists at the start, for the selected modules.
- `benchmarkSha256`: from the project owner, or `null` when there is no list.
- `limitations`: always include the ones from section 13 of the strategy that apply to the run. If `with-bugs` is assigned, say that P3 cases did not run there.

`results/<run-id>/triage.json`, one entry per `Fail`; `bugIds` only for `Defect`. One case can show several defects, so it is a list:

```json
[
  {
    "testCaseId": "TC-CART-001",
    "environment": "with-bugs",
    "classification": "Defect",
    "bugIds": ["BUG-001"],
    "rationale": "The requirement is valid and the total shown differs from it."
  }
]
```

Classifications: `Defect`, `Version difference`, `Test issue`.

In full runs the project owner reviews part of the triage and writes `results/<run-id>/triage-review.json`. Change `triage.json` to the owner's decisions; never edit the review file or argue an item out of it.

`results/<run-id>/detection.json` is written by the project owner, after the bug reports are committed.

## Quality gates

The next stage starts only after the gate is passed.

| After | Command | Manual check |
|---|---|---|
| Requirements | `node scripts/validate.mjs requirements` | Atomic, scope covered, 5 requirements checked on the site |
| Test cases | `node scripts/validate.mjs test-cases` | Strength, duplicates, clear steps |
| Execution | `node scripts/validate.mjs results --run <run-id>` | Screenshots of every `Fail` and at least 5 `Pass` |

Add `--module <module>` to check one module. Without a stage the script checks everything and the latest run.

If something is wrong, return the work to the same agent with a list: ID, problem, what you expect. At most two rounds, then ask the project owner.

After each stage run `git status` and `git diff` to confirm that the agent changed only its own files, then commit.

## Sync to Jira and Qase

Only `sync-agent` writes to Jira and Qase. The files are the source of truth and the sync goes one way, from the files to the services.

- Jira: site `toolshopdemo.atlassian.net`, project `KAN`. Requirements are Stories; confirmed defects are issues of the type the project owner chose.
- Qase: project `TOOLSHOP`. One suite per module, one run per run ID and environment.
- `docs/sync-map.json` maps project IDs to service IDs, so a repeated sync updates records instead of creating new ones.
- Nothing is deleted in the services.
- Sync only after the stage's quality gate is passed and committed, and only bugs whose triage is final.
- Results go to Qase only after the run's triage is final and its bugs are in Jira, once, with the final status and the bug keys in the comment. Recorded results are never updated: an update removes their screenshots and time.
- After a sync, check in both services that the records exist and match the files, then commit `docs/sync-map.json`.

## Demo mode

`/qa-run demo` is a short run for a video, described in `.claude/skills/qa-run/demo.md`. All hard rules above apply. These exceptions hold only in this mode:

- The agents `demo-requirements-analyst`, `demo-test-case-designer` and `demo-test-executor` write only to `demo/<run-id>/` and create their own records in Jira (epic `Demo`) and Qase (suite `Demo` and its runs). `sync-agent` and `docs/sync-map.json` are not used.
- The QA Lead creates the epic and the suite, keeps `demo/<run-id>/records.json`, and in `demo reset` marks old demo records as `demo-old`.
- `Pass`, `Flaky` and `Blocked` go to Qase right after the case. A `Fail` goes there only after the project owner's decision, with the bug key. Recorded results are never updated.
- Demo IDs start at 901. Demo results are not part of the project's figures.
