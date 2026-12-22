# Toolshop QA: Multi-Agent AI Testing Framework

An AI-powered, end-to-end software testing framework that orchestrates specialized AI agents across the QA lifecycle: from requirements analysis and test design to browser-based execution, defect triage, reporting and test management integration.

Designed with human-in-the-loop validation, automated quality gates, full traceability and evidence-based defect reporting.

**Tech stack:** Claude Code · Playwright MCP · Qase MCP · Atlassian MCP · Node.js

**[Open the full HTML report](https://halyna-krokhtiak.github.io/toolshop-qa-agents/reports/20261217-1515.html)** · **[Watch the video](https://youtu.be/VblvzYDegb0)**

[![Watch the video: QA process run by AI agents](https://img.youtube.com/vi/VblvzYDegb0/maxresdefault.jpg)](https://youtu.be/VblvzYDegb0)

## Project highlights

- Multi-agent orchestration with clearly defined responsibilities
- Real browser-based test execution
- Automated quality gates and traceability validation
- Human oversight of AI-generated decisions
- Jira and Qase integration
- Screenshot-based test evidence
- Reproducible defect verification

## Execution results

**39 requirements · 86 assigned test executions · 81 executed · 13 confirmed defects**

![39 requirements, 86 assigned executions, 13 confirmed defects. clean: 40 passed, 2 failed, 2 blocked. with-bugs: 10 passed, 29 failed, 3 blocked. Severity: 5 Critical, 7 Major, 1 Minor](docs/images/results.svg)

The 86 executions are 44 test cases: all 44 ran on `clean`, and 42 of them also on `with-bugs`, a training version with intentional defects. That is why so many cases fail there.

All 31 failed results were reviewed by the project owner, resulting in 4 corrections to AI-generated triage decisions. One exit criterion, the detection rate, was not measured: see [Exit criteria](#exit-criteria).

## My role

I designed and implemented the multi-agent QA workflow, combining traditional software testing practices with AI-driven execution.

My responsibilities included:

- Designing the multi-agent architecture and defining agent responsibilities.
- Establishing the test strategy, quality gates and exit criteria.
- Defining agent instructions, access restrictions and validation rules.
- Designing requirements-to-defect traceability.
- Defining Jira and Qase integration workflows.
- Establishing evidence collection and defect reproducibility rules.
- Evaluating AI-generated test results and triage decisions.
- Reviewing all 31 failed results and correcting 4 AI-generated triage decisions.
- Identifying limitations and risks of AI-driven software testing.

The AI agents perform operational testing tasks, while I retain ownership of the QA strategy, quality standards and final defect decisions.

## AI agent evaluation

The project evaluates not only the application under test but also the reliability of AI-generated QA decisions.

| Metric | Result |
|---|---:|
| AI triage decisions reviewed | 31 |
| Decisions accepted without changes | 27 |
| Decisions corrected by the human reviewer | 4 |
| Human–AI agreement rate | 87.1% |
| Human correction rate | 12.9% |
| Human review coverage | 100% |

All four corrections were of one kind: the AI called a different sign-in error message a defect, and I classified it as an acceptable difference between the versions. This shows why human oversight remains important in AI-driven testing, particularly when distinguishing actual defects from acceptable behavioral differences.

These metrics represent human–AI agreement for a single run, not independently validated AI accuracy. Source: [`triage-review.json`](results/20261217-1515/triage-review.json).

## What is tested

The shop is [Toolshop](https://practicesoftwaretesting.com), a public practice site by [testsmith-io](https://github.com/testsmith-io). It has two versions:

| Name here | Address | Used for |
|---|---|---|
| `clean` | https://practicesoftwaretesting.com | The reference version: requirements are written from it, all cases run on it |
| `with-bugs` | https://with-bugs.practicesoftwaretesting.com | **A training version with intentional defects**: P1 and P2 cases run on it |

**`clean` is a reference, not a defect-free version.** It is the version without intentional defects, so its behavior is the baseline for the requirements. It can still have defects of its own: this run confirmed two there, `BUG-002` and `BUG-003`. There is one more consequence: if the reference itself behaves wrongly, a requirement written from it can repeat the mistake.

The defects found on `with-bugs` were put there on purpose, for practice. They say nothing about the quality of the author's work.

## How it works

```mermaid
flowchart TD
    Owner(["Project owner (me)"]) -->|approves strategy| Lead[QA Lead<br/>sets tasks, checks, triages]
    Lead --> RA[requirements-analyst<br/>explores the clean site]
    RA -->|REQ| G1{Gate}
    G1 --> TD[test-case-designer<br/>no access to the site]
    TD -->|TC| G2{Gate}
    G2 --> TE[test-executor<br/>real browser, screenshots]
    TE -->|results as JSON| G3{Gate}
    G3 --> TR[Triage by the QA Lead]
    TR --> Review([Owner reviews the triage])
    Review -->|confirmed defects| BR[test-executor<br/>writes bug reports]
    BR --> Files[(Project files<br/>source of truth)]
    Files --> Report[HTML report<br/>built by a script]
    Files --> SA[sync-agent<br/>one way, never deletes]
    SA -->|requirements, bugs| Jira[(Jira)]
    SA -->|cases, runs, results| Qase[(Qase)]
    G1 -.->|rework| RA
    G2 -.->|rework| TD
    G3 -.->|rework| TE
```

- **Separate roles.** Each agent writes only to its own files. The designer cannot open the site, so an unclear requirement goes back instead of being guessed. The executor is not told that defects are expected.
- **Proof.** Every `Pass` and `Fail` has a screenshot. A `Fail` counts only if it happens twice, from a clean session.
- **Traceability.** `BUG-008` → `TC-CART-002` → `REQ-CART-002`. A script checks every link.
- **Gates.** A stage starts only after a script and the QA Lead have checked the previous one.

### Agent access restrictions

Some restrictions are technical: Claude Code gives an agent only the tools listed in its file in `.claude/agents/`. The others are instructions in the prompts: the agent is told to follow them, but nothing blocks it.

| Restriction | Type | How it is enforced or checked |
|---|---|---|
| The designer cannot open the site | **Technical** | It has no browser tools |
| The main analyst, designer and executor cannot write to Jira or Qase | **Technical** | They have no Jira or Qase tools |
| Agents with a browser cannot run their own JavaScript on the page | **Technical** | These two browser tools are disabled |
| `sync-agent` cannot delete records in Jira or Qase, or update recorded results in Qase | **Technical** | It has no tools for this |
| Jira issues are not closed or moved to another status | Instruction | Rule in the prompt of `sync-agent` |
| Each agent writes only to its own folders | Instruction | The QA Lead checks `git diff` after every stage |
| Only the two Toolshop addresses are opened | Instruction | The browser itself has no list of allowed sites |
| No passwords, card or bank account numbers, no new accounts | Instruction | Cases that need them are `Blocked` in the plan |
| The executor is not told that defects are expected | Instruction | Rule for the QA Lead's briefing |

## Jira and Qase

In the main process `sync-agent` is the only agent that writes to Jira and Qase, and it runs when the QA Lead asks for it.

- **Jira:** requirements are Stories. Confirmed defects are Bugs, linked to their requirements.
- **Qase:** test cases are linked to their Jira requirement. Each run and environment has its own test run with results and screenshots.
- The sync goes one way, from the files to the services. [`docs/sync-map.json`](docs/sync-map.json) stores the matching IDs, so a repeated sync updates requirements, cases and bugs instead of duplicating them.
- Results are written once, after triage, with their final status and bug keys. They are never updated afterwards.

Both workspaces are private. The files in this repository are complete without them.

## Screenshots

| Jira story | Qase case with Jira link |
|---|---|
| ![A requirement as a Jira story](docs/images/jira-story.png) | ![A Qase test case linked to its Jira story](docs/images/qase-case.png) |

| Qase run with Passed and Failed | Jira bug with links |
|---|---|
| ![A Qase run with passed and failed results](docs/images/qase-run.png) | ![A Jira bug with its links](docs/images/jira-bug.png) |

## Run it in 4 steps

You need [Claude Code](https://code.claude.com), Node.js and Microsoft Edge. The browser setup in `.mcp.json` is written for Windows.

1. Clone the repository: `git clone https://github.com/Halyna-Krokhtiak/toolshop-qa-agents.git`.
2. Open its folder in Claude Code and approve the `playwright` server. `qase` and `atlassian` are needed only for the sync; Qase reads its token from the `QASE_API_TOKEN` environment variable.
3. Type `/qa-run smoke` for a short run of up to 5 P1 cases on both versions.
4. Open `reports/<run-id>.html`.

Other modes: `/qa-run` (everything), `/qa-run cart` (one module), `/qa-run execute` (existing cases only).

## Demo mode

`/qa-run demo` is a short run for recording a video: 2 new `catalog` requirements and 2 test cases, run on `clean` and then on `with-bugs`. The results are real, and the run pauses after each stage.

- **Its own agents.** `demo-requirements-analyst`, `demo-test-case-designer` and `demo-test-executor` follow the rules of the main agents, but create their records in Jira and Qase themselves. `sync-agent` is not used.
- **Its own files.** Each run is in `demo/<run-id>/`, with IDs from 901. Its results are not part of the figures below. The runs are listed in [`demo/README.md`](demo/README.md).
- **The owner decides.** A failed case goes to Qase, and its bug to Jira, only after the owner's decision.

This mode needs Jira and Qase. The names of the author's workspaces are in `CLAUDE.md` and in the [scenario](.claude/skills/qa-run/demo.md); replace them with your own.

## Results in detail

Run `20261217-1515`, Microsoft Edge, 1440x900. Report: [open in the browser](https://halyna-krokhtiak.github.io/toolshop-qa-agents/reports/20261217-1515.html) or [as a file](reports/20261217-1515.html).

| | `clean` | `with-bugs` |
|---|---|---|
| Cases assigned | 44 | 42 |
| Pass | 40 | 10 |
| Fail | 2 | 29 |
| Flaky | 0 | 0 |
| Blocked | 2 | 3 |
| Pass rate, without Blocked | 95% (40 of 42) | 26% (10 of 39), low as expected: see below |

| Module | `clean` | `with-bugs` |
|---|---|---|
| auth | 9 Pass, 2 Blocked | 3 Pass, 5 Fail, 2 Blocked |
| catalog | 8 Pass | 3 Pass, 3 Fail, 1 Blocked |
| product | 3 Pass | 3 Pass |
| cart | 12 Pass | 12 Fail |
| checkout | 5 Pass, 2 Fail | 7 Fail |
| contact | 3 Pass | 1 Pass, 2 Fail |

- **Defects: 13** (5 Critical, 7 Major, 1 Minor): 2 on `clean` and 11 on `with-bugs`. One defect often fails several cases.
- **Not every `Fail` is a defect.** Of 31 failed results, 25 are defects and 6 are differences between the two versions (see below).
- **Requirements: 39**, all covered by test cases, 37 verified by at least one executed case.

**The low pass rate on `with-bugs` is expected.** This version has intentional defects, and the cases are there to find them. One defect often fails several cases, so the rate says nothing about how many defects there are.

### Exit criteria

**The exit criteria were not met.** Seven of the eight measures are within their thresholds. The eighth, the share of known defects that the process finds, was not measured, because no list of expected defects was prepared before the run. So this run shows what the process found, not what it missed.

### Why Qase shows 29 Failed on `with-bugs`, but only 23 are defects

For this run Qase holds the statuses as the executor recorded them: 29 Failed on `with-bugs`. The executor only compares the page with the expected result. Triage then decides what each failure means: 23 of the 29 are defects and 6 are `Version difference`. The 23 failed results come from 11 different bugs, because one bug can fail several cases.

| Case | Why it is not a defect |
|---|---|
| `TC-AUTH-001` | The fields are named "Your E-mail *" and "Your password *". The meaning is the same and the form works, so the user loses nothing. |
| `TC-AUTH-002` | Owner decision: this version shows one general message, "Invalid email or password", for all invalid inputs, which may be its design. |
| `TC-AUTH-003` | Owner decision, same reason as `TC-AUTH-002`. |
| `TC-AUTH-008` | Owner decision, same reason as `TC-AUTH-002`. |
| `TC-AUTH-011` | Owner decision, same reason as `TC-AUTH-002`. |
| `TC-CONTACT-002` | Only the label differs ("Message" without an asterisk); the length check under test works. |

In later runs results go to Qase only after triage, so a `Version difference` is recorded there as Skipped, not Failed.

## What was not verified

- Anything that needs an account: `TC-AUTH-007` and `TC-AUTH-009` are `Blocked` on both versions.
- Payment methods that need a card or bank account number.
- P3 cases on `with-bugs`.
- Checkout after the sign-in step on `with-bugs`, because guests cannot get past it (`BUG-013`).
- Other browsers and mobile layouts.

**Why accounts and cards are left out.** Toolshop is a public demo site of another author with a shared database. The safety rules of the agents do not let them create or store passwords, or enter card or bank account numbers, on such a site, not even invented ones. This is a limit of the agents, not of the shop. A local copy run with Docker could remove it in the future. Details: section 6 of the [test strategy](docs/test-strategy.md).

The database is public and shared, so a repeated run can give different results.

## Lessons learned

| Problem | What I changed |
|---|---|
| **The AI treated a difference as a defect.** Four sign-in cases failed because `with-bugs` shows one general error message. | Triage has a separate class, `Version difference`, and the owner's decision is final. |
| **A `Pass` from an agent is not proof in itself.** | Before the full run the executor got two deliberately wrong cases, and it reported both as `Fail`. Every `Pass` and `Fail` needs a screenshot, and a `Fail` must happen twice. |
| **Loose instructions gave uneven evidence.** | The executor's prompt now fixes the file names of screenshots, when to take them, and that a result is saved before the next case starts. |
| **One failed case can show several defects.** The first triage format allowed only one bug per case. | Triage now stores a list of bugs, and a script checks the links in both directions. |
| **Updating a result in Qase removed its screenshots and time.** | Results are written once, after triage, and `sync-agent` no longer has the tool to update them. |
| **Agents do only what is written down.** The first demo agents created cases and bugs but did not link them to their Jira stories. | The links became explicit steps, and the agents got the tools for them. |
| **Fixed test data is fragile on a shared public database.** | A catalog case no longer names a brand; it takes the first one in the filter during the run. |
| **Without a list of known defects there is no detection rate.** The run shows what was found, not what was missed. | Still open. The method is in [`docs/benchmark.md`](docs/benchmark.md); the list must be ready before the next full run. |

## Where things are

| Path | Content |
|---|---|
| `docs/test-strategy.md` | Scope, risks, priorities, thresholds |
| `docs/requirements/`, `docs/test-cases/` | Requirements and test cases by module |
| `results/<run-id>/` | Results, triage and bug reports |
| `evidence/` | Screenshots |
| `.claude/agents/`, `.claude/skills/qa-run/` | The four main agents, the three demo agents and the command |
| `demo/<run-id>/` | Files of the demo mode |
| `scripts/` | Checks, the report generator and the results chart |
| `index.html` | Start page of the reports on GitHub Pages |
