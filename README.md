# Toolshop QA: a test process run by AI agents

AI agents test a web shop from requirements to bug reports, in a real browser. A person owns the strategy and has the final word on every defect.\
**39 requirements · 86 test cases assigned across two versions, 81 executed and 5 blocked · 13 defects**\
Video: [QA process run by AI agents](https://youtu.be/VblvzYDegb0)

[![Watch the demo video on YouTube](https://img.youtube.com/vi/VblvzYDegb0/maxresdefault.jpg)](https://youtu.be/VblvzYDegb0)

## My role

I designed the process, the roles of the agents and the quality gates. I reviewed the triage of all 31 failed results and changed 4 decisions of the QA Lead (also an AI role).

**Built with:** Claude Code, Playwright MCP, Qase MCP, Atlassian MCP, Node.js.

## What is tested

The shop is [Toolshop](https://practicesoftwaretesting.com), a public practice site by [testsmith-io](https://github.com/testsmith-io). It has two versions:

| Name here | Address | Used for |
|---|---|---|
| `clean` | https://practicesoftwaretesting.com | The reference: requirements are written from it, all cases run on it |
| `with-bugs` | https://with-bugs.practicesoftwaretesting.com | **A training version with intentional defects**: P1 and P2 cases run on it |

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

## Results of the full run

Run `20261217-1515`, Microsoft Edge, 1440x900. Full report: [`reports/20261217-1515.html`](reports/20261217-1515.html).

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
- **The owner reviewed all 31** and changed the QA Lead's decision in 4 of them.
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

## Where things are

| Path | Content |
|---|---|
| `docs/test-strategy.md` | Scope, risks, priorities, thresholds |
| `docs/requirements/`, `docs/test-cases/` | Requirements and test cases by module |
| `results/<run-id>/` | Results, triage and bug reports |
| `evidence/` | Screenshots |
| `.claude/agents/`, `.claude/skills/qa-run/` | The four main agents, the three demo agents and the command |
| `demo/<run-id>/` | Files of the demo mode |
| `scripts/` | Checks and the report generator |
