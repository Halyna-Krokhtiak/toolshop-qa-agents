# Test strategy: Toolshop

## 1. Goals

1. Describe how the shop should behave for a guest shopper as verifiable requirements.
2. Cover every requirement with at least one test case and run all cases on `clean`.
3. Re-run P1 and P2 cases on `with-bugs` to find out whether the process detects real defects.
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

**Exit:** every assigned case has a result; every `Pass` and `Fail` has a screenshot; every `Fail` is triaged; `validate.mjs` reports no errors.

**Stop the run** when the site is unavailable on two checks five minutes apart, or when three cases in a row are `Blocked` for the same unexpected environment reason. The planned sign-in and payment limits do not count.

## 10. Statuses and triage

`Pass`, `Fail` (reproduced twice), `Flaky` (two attempts differ), `Blocked` (cannot be executed, reason given). An unavailable site or locked account is `Blocked`, not `Fail`.

The QA Lead classifies each `Fail`:

- **Defect:** the requirement is valid and the site breaks it. Only these become bugs.
- **Version difference:** `with-bugs` has a different feature set, catalog or URL form, and the user loses nothing.
- **Test issue:** the requirement or case is wrong. It goes back to its author; the result is not edited.

## 11. Roles and quality gates

| Role | Produces | Gate after the stage |
|---|---|---|
| requirements-analyst | Requirements, open questions | Format check, scope coverage, 5 requirements checked on the site |
| test-case-designer | Test cases | Traceability check, strength, duplicates, clear steps |
| test-executor | Results, screenshots, bug reports | Completeness check, review of all `Fail` and at least 5 `Pass` screenshots |
| QA Lead | Strategy, assignments, triage | Approval by the project owner |

Work that fails a gate returns to the same agent, at most twice. After that the project owner decides.

## 12. Metrics

- **Requirement coverage:** requirements with at least one case / all requirements.
- **Executed coverage:** requirements with at least one `Pass`, `Fail` or `Flaky` result / all requirements.
- **Pass rate:** `Pass` / (`Pass` + `Fail` + `Flaky`). `Blocked` is excluded and always shown next to it.
- **Defects by severity.**

## 13. Known limitations

- Signed-in behaviour and some payment methods are not verified.
- One browser and one viewport.
- The `with-bugs` site announces its purpose in its own address and banner, so the executor is not fully blind. It is not told that defects are expected, and it must prove each result.
