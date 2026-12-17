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

Read `results/<run-id>/bugs/` and create `results/<run-id>/detection.json`. An item is found when a bug report describes the same wrong behaviour in the same place. Do not include descriptions: later runs could read them.

```json
{
  "benchmarkSha256": "<run Get-FileHash again and paste the value>",
  "expected": [
    { "id": "EXP-001", "module": "cart", "inScope": true, "bugId": "BUG-001" },
    { "id": "EXP-002", "module": "contact", "inScope": true, "bugId": null },
    { "id": "EXP-003", "module": "auth", "inScope": false, "bugId": null }
  ]
}
```

`validate.mjs` compares the fingerprint with the one stored before the run. `report.mjs` calculates the detection rate and lists missed items by ID and module.
