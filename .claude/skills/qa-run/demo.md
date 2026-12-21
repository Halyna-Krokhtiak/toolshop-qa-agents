# /qa-run demo

A short run for recording a video: 2 new `catalog` requirements, 2 cases, `clean` and then `with-bugs`. The results are real. Stages 1–8 of `SKILL.md` do not apply.

- `demo`: record a take
- `demo reset`: put the records of earlier takes aside (last section)

Agents: `demo-requirements-analyst`, `demo-test-case-designer`, `demo-test-executor`. If they are not available, ask the user to open a new session. Do not use other agents instead.
Services: Jira `toolshopdemo.atlassian.net`, project `KAN`; Qase project `TOOLSHOP`.

## Files

Each take has its own root `demo/<run-id>/`, with the same structure as the project: `docs/`, `results/<run-id>/`, `evidence/`. Write nothing for a take outside it, so that full runs do not change. The scripts take it as `--root demo/<run-id>`.

IDs start at 901 (`REQ-CATALOG-901`, `TC-CATALOG-901`, `BUG-901`) and continue across takes: use the next number that no folder in `demo/` has. Never reuse an ID.

The QA Lead keeps `demo/<run-id>/records.json` and updates it after every reply of an agent:

```json
{
  "runId": "20260101-0900",
  "archived": false,
  "jira": { "epic": "KAN-1", "requirements": { "REQ-CATALOG-901": "KAN-2" }, "bugs": {} },
  "qase": { "suite": 1, "testCases": { "TC-CATALOG-901": 1 }, "runs": { "clean": 1 } }
}
```

`docs/sync-map.json` and `sync-agent` are not used.

## Topics

1. Clearing a category filter brings back the full product list.
2. Sorting by product name applies to the whole list, also on page 2.

Give the analyst only these topics. Say nothing to any agent about expected results or earlier defects. If a topic cannot be used, ask the user.

## Pauses

After stages 1–4, and after stage 5 if it took place, give the links to the new records, write exactly this line with the stage number, and end the turn:

«Етап N готовий, покажи у браузері, потім напиши далі»

Continue only when the user writes «далі». Keep other messages short: they are visible in the video.

## Stages

**0. Prepare.** Check that both sites open and that Jira and Qase answer. Find the epic `Demo` in Jira (JQL `project = KAN AND issuetype = Epic`, exact summary) and the suite `Demo` in Qase; create one only if it does not exist. If a `records.json` has `"archived": false`, offer `demo reset` first. Create the run ID with `node scripts/report.mjs --new-run-id`. Give the links to the epic and the suite, write «Підготовка готова, відкрий епік і suite Demo, потім напиши далі» and end the turn.

**1. Requirements.** Call the analyst for part 1. Check: `node scripts/validate.mjs requirements --root demo/<run-id>`, then read both requirements: atomic, checkable, not in the project yet. Return problems as usual. Then say in one line that the analyst is now creating the Stories in Jira, and continue the same agent (`SendMessage`) with part 2. Check in Jira: type, epic, labels, text. Pause.

**2. Test cases.** The same with the designer: part 1, `node scripts/validate.mjs test-cases --root demo/<run-id>`, strength of each case, one line that the cases are now created in Qase, part 2, check in Qase, including the link from each case to its Story. Pause.

**3. Clean.** Write `results/<run-id>/plan.json` in the demo root with `"mode": "demo"`, both cases on both environments, `benchmarkSha256: null` and the limitations that apply. Call the executor for part 1 with `clean`, `https://practicesoftwaretesting.com`. Look at every screenshot. If there is a `Fail`, do stage 5 for it after the pause. Pause.

**4. With-bugs.** The same with `with-bugs`, `https://with-bugs.practicesoftwaretesting.com/#`. Do not tell the executor that defects are expected. Pause.

**5. Failed cases.** Only if there is a `Fail`:

- Compare the screenshots with the requirement and write `triage.json`.
- Tell the user the difference, the classification and the reason. If an existing bug in `KAN` looks like the same defect, name its key. Ask whether to create the bug and wait for «так».
- «Так»: continue the executor of that environment with part 2.
- «Ні»: ask for the classification if it is not clear, change `triage.json`, and let the executor record the result without a bug.
- Check in both services: the bug, its links and its "Relates" link to the Story, the status, the comment with the key, and the screenshots. Pause.

If both cases pass on both environments, say so and finish without a bug. Do not change or repeat cases, or look for other failures, to get one.

**Finish.** Run `node scripts/validate.mjs --root demo/<run-id> --run <run-id>`. Check with `git status` that only `demo/<run-id>/` changed, commit it, and give the user the four results and all links. If a recorded result is wrong, report it; do not update it.

## demo reset

Nothing is deleted. Collect the records from every `records.json` with `"archived": false`, show the list, and wait for «так». The QA Lead does this itself, and only for IDs in those files:

- **Jira Stories and Bugs:** read the issue, then set its labels to the existing ones plus `demo-old` and its parent to the epic `Demo (old)` (create it if missing). Then move it to `Done`.
- **Qase cases:** read the case, then set its tags to the existing ones plus `demo-old`, its status to deprecated and its suite to `Demo (old)` (create it if missing).
- **Qase runs:** title prefix `[demo-old] `, tags `toolshop`, `demo`, `demo-old`. Do not touch the results.
- **Files:** set `"archived": true` in `records.json` once all its records are done. Everything else stays.

Never change the epic `Demo`, the suite `Demo` or records of the main process. At the end check that the epic and the suite `Demo` are empty and commit the changed `records.json` files.
