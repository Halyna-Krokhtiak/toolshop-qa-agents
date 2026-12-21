# Test strategy: Toolshop

## 1. Goals

1. Describe how the shop should behave for a guest shopper as verifiable requirements.
2. Cover every requirement with at least one test case and run all cases on `clean`.
3. Re-run P1 and P2 cases on `with-bugs` and find at least 70% of the in-scope defects on a list that was fixed before the run and that neither the agents nor the QA Lead have seen (section 12).
4. Keep a trace from every bug to a test case and from there to a requirement.

| Environment | URL | Use |
|---|---|---|
| `clean` | https://practicesoftwaretesting.com | Reference: exploration, requirements, all cases |
| `with-bugs` | https://with-bugs.practicesoftwaretesting.com | Training version with intentional defects: P1 and P2 cases |

## 2. Scope

**In scope:** `auth` (sign-in form, negative sign-in), `catalog` (search, sorting, filters, price range, pagination), `product`, `cart`, `checkout` as a guest, `contact`.

**Covered by cases but reported as `Blocked`:** behaviour that needs a signed-in customer. The agents do not type account passwords on a public site. These cases stay in the suite so the gap is visible in coverage figures.

**Not tested, and why:**

| Area | Reason |
|---|---|
| Admin area | Shared database: changes would affect other people |
| Registration, password reset and change | Would create or alter accounts on a public site |
| Payment methods that need a card or account number | The agents do not enter such numbers, even invented ones |
| API, load, security attacks | Different goals and tools; load and attacks are not acceptable on a public site |
| Mobile and tablet viewports | Rated P3 for this project: the demo checks functions, not layout. Excluded from all runs |
| Chat, product comparison, live activity, other languages, external links | Not part of the main purchase path |

## 3. Product risks

| Risk | Likelihood | Impact | How we cover it |
|---|---|---|---|
| Wrong price or total in cart or checkout | Medium | High | P1 cases: record the price on the page, then compare it across catalog, product, cart and checkout |
| Guest cannot finish a purchase | Medium | High | P1 end-to-end path, step guards in checkout |
| Cart loses items or accepts an invalid quantity | Medium | High | State transitions (add, update, remove) and quantity boundaries |
| Search, filter or sort returns wrong products | High | Medium | Compare every visible result with the chosen condition |
| Invalid data is accepted by forms | High | Medium | Negative and boundary cases per field |
| Sign-in reveals or accepts something it should not | Low | High | Negative sign-in with an invented address |
| Broken navigation or misleading labels | Medium | Low | Checked as part of functional steps |

## 4. Test types and levels

System-level black-box testing through the user interface: functional, negative and boundary testing. The `with-bugs` run is a regression run of the same cases. There is no unit, API or performance level.

## 5. Test design techniques

| Technique | Where |
|---|---|
| Equivalence partitioning | Search terms (match, no match), form fields, filters |
| Boundary value | Quantity, price range, message length, first and last page |
| Decision table | Combined filters, required-field combinations, payment method against its fields |
| State transition | Cart (empty, filled, updated, emptied), checkout steps |
| Error guessing | Spaces around input, back button, page reload, double click |

## 6. Test data and the shared database

- Products, prices and stock can change at any time. Cases never hard-code a price or availability: the executor records the value on the page first and then compares against it.
- A case that needs a product describes it by a property ("the first product in stock"), not by a fixed price.
- Personal data is invented. Email addresses use the reserved `example.com` domain.
- Negative sign-in uses an invented address and an invented password, never a published account, to avoid locking shared accounts.
- Orders and contact messages are submitted only where a case requires it, once per attempt.

**Accounts and payment data.** The test object is a public demo site of another author, with a shared database.

- On this site the agents do not create or store account passwords and do not enter card or bank account numbers, not even invented or test ones. This limit comes from the safety rules of the agents for public sites of other people, not from the site itself.
- No accounts are registered. The only accounts that could be used are the test accounts published by the author. The agents do not type their passwords either, so no run has used them so far.
- Cases that need registration, a typed account password or card data get the status `Blocked` with this reason (`blockedBy: Planned limit`).

Effect on coverage:

| Requirement | Case | Priority | Effect |
|---|---|---|---|
| REQ-AUTH-007: Signing out returns the customer to guest state | TC-AUTH-007 | P2 | Not verified on either version |
| REQ-AUTH-009: Valid credentials sign the customer in | TC-AUTH-009 | P2 | Not verified on either version |
| REQ-AUTH-006: A guest cannot open customer pages by address | TC-AUTH-007 | P2 | Verified for a guest by TC-AUTH-006; not verified after sign-out |

Registration, the pages of a signed-in customer (such as profile, order history and favourites) and payment by card or bank account have no requirements or cases, so the coverage figures do not show this gap.

**Possible solution in the future:** run Toolshop locally with Docker. On a local copy an agent could prepare accounts and payment data itself. This has not been tried. A draft of such an agent is in `docs/drafts/test-data-manager.md`.

## 7. Environment

- Microsoft Edge through Playwright MCP, viewport 1440 × 900, English interface.
- Every case starts in a new isolated browser session: no cookies, storage or cart from an earlier case.
- Steps wait for visible content, not for a fixed time. Content that has not appeared after 30 seconds is treated as not shown.
- The browser is shared, so modules run one after another.

## 8. Priorities and severity

| Priority | Definition |
|---|---|
| P1 | The user cannot buy, or may pay a wrong amount, if this fails |
| P2 | A main function is impaired but there is another way to reach the goal |
| P3 | Minor inconvenience, rare path or cosmetic effect |

| Severity | Definition |
|---|---|
| Critical | Main path is stopped or money or data is wrong, no workaround |
| Major | Important function gives a wrong result, or the workaround is hard to find |
| Minor | Function works with a limitation and has an easy workaround |
| Trivial | Text or appearance only |

Priority belongs to requirements and cases; severity belongs to defects.

## 9. Entry, exit and stop criteria

**Entry to execution:** requirements and cases passed their gates; the site opens in Edge.

**Exit, completeness (every run):** every assigned case has a result; every `Pass` and `Fail` has a screenshot; every `Fail` is triaged; `validate.mjs` reports no errors.

**Exit, quality (full runs):**

| Measure | Threshold |
|---|---|
| Requirement coverage | 100% |
| Executed coverage, all requirements | ≥ 75% |
| Executed coverage, P1 requirements without a planned limit | 100% |
| Unplanned `Blocked` / assigned cases | ≤ 5% |
| `Flaky` / executed cases | ≤ 5% |
| `Test issue` / executed cases | ≤ 5% |
| Triage items selected for owner review that were reviewed | 100% |
| Detection rate on `with-bugs` | ≥ 70% |

A run that misses a threshold is still reported, with the verdict "exit criteria not met". A threshold is not changed after the run has started. Pass rate has no threshold on purpose: it describes the site, and a target would reward weak cases. The values are starting points, to be reviewed after the first full run.

**Stop the run** when the site is unavailable on two checks five minutes apart, or when three cases in a row are `Blocked` for the same unexpected environment reason. The planned sign-in and payment limits do not count.

## 10. Statuses and triage

`Pass`, `Fail` (reproduced twice), `Flaky` (two attempts differ), `Blocked` (cannot be executed, reason given). An unavailable site or locked account is `Blocked`, not `Fail`.

The QA Lead classifies each `Fail`:

- **Defect:** the requirement is valid and the site breaks it. Only these become bugs.
- **Version difference:** `with-bugs` has a different feature set, catalog or URL form, and the user loses nothing.
- **Test issue:** the requirement or case is wrong. It goes back to its author; the result is not edited.

**Independent check of triage (full runs).** The QA Lead's classification affects the detection rate and the `Test issue` share, so the project owner reviews:

- every `Version difference` and every `Test issue`
- 20% of the `Defect` classifications, rounded up, at least one

`validate.mjs` selects the sample from the run ID and case IDs, so the QA Lead cannot choose it. The owner judges each item against the requirement and the screenshots, before bug reports are written and without consulting the list of expected defects. The owner's decision is final. If the owner disagrees with any sampled `Defect`, all of them are reviewed. Both classifications are stored, and the report shows how often they agreed.

## 11. Roles and quality gates

| Role | Produces | Gate after the stage |
|---|---|---|
| requirements-analyst | Requirements, open questions | Format check, scope coverage, 5 requirements checked on the site |
| test-case-designer | Test cases | Traceability check, strength, duplicates, clear steps |
| test-executor | Results, screenshots, bug reports | Completeness check, review of all `Fail` and at least 5 `Pass` screenshots |
| QA Lead | Strategy, assignments, triage | Approval by the project owner |

Work that fails a gate returns to the same agent, at most twice. After that the project owner decides.

## 12. Metrics

- **Requirement coverage:** requirements with at least one assigned case / all requirements.
- **Executed coverage:** requirements with at least one `Pass`, `Fail` or `Flaky` result / all requirements.
- **Pass rate:** `Pass` / (`Pass` + `Fail` + `Flaky`). `Blocked` is excluded and always shown next to it.
- **Planned limit:** a `Blocked` case that needs sign-in or a card or account number. All other `Blocked` cases are unplanned.
- **Defects by severity.**
- **Triage agreement:** reviewed items where the owner kept the QA Lead's classification / reviewed items.
- **Detection rate:** expected in-scope defects matched to at least one bug report / all expected in-scope defects. Missed defects are listed next to it.

**How detection stays blind:**

1. The project owner keeps the list of expected defects outside the repository. The QA Lead and the agents never see it.
2. Before the first `with-bugs` run the owner marks each item as in scope (a guest can see it in a module from section 2) or not, and gives the QA Lead only the file's SHA-256. It is stored in `plan.json`, so a later change to the list would show.
3. After the bug reports are committed, the owner matches them to the list. The bug reports no longer change.
4. The result contains only item IDs, modules and matched bugs, so it does not give hints to later runs.

**Matching rules.** The unit of counting is the expected defect, not the bug report.

- **Match:** the report describes the same wrong behaviour, in the same function and under the same condition. The same page or module is not enough. Different wording or severity does not matter.
- **One report, two expected defects:** both are found only if the report states both wrong behaviours in its actual result. Otherwise only the stated one is found.
- **Two reports, one expected defect:** it counts as found once. The reports are linked to the same item, and neither is an additional finding.
- **Partial or doubtful match:** missed.
- Only bug reports count. A remark in `notes` or a `Fail` with another classification does not.

Items that only a P3 case could reveal stay in scope and count as missed. Bugs that are not on the list are reported as additional findings and do not raise the rate. Without a list the rate is "not measured" and goal 3 is not met. Steps and file format: `docs/benchmark.md`.

## 13. Known limitations

- Signed-in behaviour, registration and payment methods that need a card or bank account number are not verified. The reason is the safety rules of the agents for public sites of other people, not the site. Affected cases and requirements: section 6.
- **P3 cases do not run on `with-bugs`.** This saves time, but defects that only a P3 case would reveal are missed there.
- **The detection rate is only partly repeatable.** The database is public, shared and not pinned: products, prices, stock and the site itself can change between runs, and other people's actions can hide or reveal a defect. A rate belongs to one run. A difference between two runs does not by itself show that the process became better or worse.
- The list of expected defects may be incomplete, and the rate says nothing about defects that are not on it.
- One browser and one desktop viewport; mobile and tablet layouts are not checked.
- The `with-bugs` site announces its purpose in its own address and banner, so the executor is not fully blind. It is not told that defects are expected, and it must prove each result.
