# Detection benchmark: instructions for the project owner

The benchmark measures how many expected defects the process finds and how many it misses. It works only if the QA Lead and the agents never see the list. **Keep the list outside this repository and do not paste it into the chat.**

## Before the first `with-bugs` run

1. Create a file outside the project folder, for example `expected-defects.md` in your Documents folder. One line per defect:

   ```
   EXP-001 | in scope: yes | module: cart | <what is wrong>
   ```

2. Mark an item as in scope when a guest can see the defect in `auth`, `catalog`, `product`, `cart`, `checkout` or `contact`. Mark it as out of scope when it needs a signed-in customer, a card or account number, or a mobile viewport. Do not exclude an item because it looks minor.
3. Get the file's fingerprint and send only that value to the QA Lead:

   ```powershell
   (Get-FileHash "$HOME\Documents\expected-defects.md" -Algorithm SHA256).Hash
   ```

4. Do not change the file after that.

## After the bug reports are committed

Read `results/<run-id>/bugs/` and create `results/<run-id>/detection.json`. Use the matching rules in section 12 of `docs/test-strategy.md`. `bugIds` lists every report that matches the item; the same bug ID may appear under several items. An empty list means missed. Do not include descriptions: later runs could read them.

```json
{
  "benchmarkSha256": "<run Get-FileHash again and paste the value>",
  "expected": [
    { "id": "EXP-001", "module": "cart", "inScope": true, "bugIds": ["BUG-001", "BUG-004"] },
    { "id": "EXP-002", "module": "contact", "inScope": true, "bugIds": [] },
    { "id": "EXP-003", "module": "auth", "inScope": false, "bugIds": [] }
  ]
}
```

`validate.mjs` compares the fingerprint with the one stored before the run. `report.mjs` calculates the detection rate and lists missed items by ID and module.

## Triage review

This comes earlier, before bug reports are written. Do it without looking at the list of expected defects.

1. Run `node scripts/validate.mjs results --run <run-id>`. Lines with `triage review pending` name the items to review.
2. For each one read the requirement, the result in `results/<run-id>/<environment>/` and the screenshots.
3. Write your decisions to `results/<run-id>/triage-review.json`. Copy the QA Lead's classification from `triage.json` as it is:

```json
[
  {
    "testCaseId": "TC-CART-001",
    "environment": "with-bugs",
    "leadClassification": "Version difference",
    "ownerClassification": "Defect",
    "comment": "The requirement applies to both versions."
  }
]
```

The QA Lead then changes `triage.json` to your decisions. Run the command again: a disagreement on a `Defect` adds the remaining ones to the review.
