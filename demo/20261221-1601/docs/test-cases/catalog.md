# Test cases: catalog

### TC-CATALOG-901: Clearing the category filter "Hammer" brings back the full product list
- Requirement: REQ-CATALOG-901
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. No filter, search or sort order has been selected.
- Test data: Category "Hammer"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, wait until the products are shown (at most 30 seconds) and note the names of all products on page 1 from left to right and from top to bottom as LIST_A, and the highest page number in the page navigation below the list as PAGES_A | The home page shows a list of products and the page navigation, and no checkbox under "By category:" is selected |
| 2 | Select the checkbox "Hammer" under "By category:" and wait until the list has been updated (at most 30 seconds) | The checkbox "Hammer" is selected and the list shows other products than LIST_A |
| 3 | Clear the checkbox "Hammer", wait until the list has been updated (at most 30 seconds) and compare the names of all products on page 1, from left to right and from top to bottom, with LIST_A | The checkbox "Hammer" is not selected, and page 1 shows exactly the names in LIST_A in the same order, with none missing and none added |
| 4 | Compare the highest page number in the page navigation below the list with PAGES_A | The highest page number is equal to PAGES_A |

### TC-CATALOG-902: Sorting by name from A to Z continues on page 2
- Requirement: REQ-CATALOG-902
- Priority: P2
- Type: Positive
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. No filter, search or sort order has been selected. The case can only show that sorting works if the product names on page 1 are not already in alphabetical order before sorting; step 1 checks this and says what to do if they are.
- Test data: Sort order "Name (A - Z)"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, wait until the products are shown (at most 30 seconds) and read the product names on page 1 from left to right and from top to bottom. If they are already in alphabetical order, ignoring upper and lower case, stop and record the case as Blocked with this reason in the notes | The home page shows a list of products, and the page navigation below the list offers more than one page |
| 2 | Select "Name (A - Z)" in the "Sort" list, wait until the list has been updated (at most 30 seconds) and compare the name of every product on page 1, from left to right and from top to bottom, with the name before it, ignoring upper and lower case | Every name on page 1 is the same as the name before it or comes after it in alphabetical order |
| 3 | Note the name of the last product on page 1 as LAST_NAME_1 | LAST_NAME_1 is recorded |
| 4 | Select "2" in the page navigation below the list, wait until the list has been updated (at most 30 seconds) and compare the name of the first product with LAST_NAME_1, ignoring upper and lower case | Page 2 is shown, and its first name is the same as LAST_NAME_1 or comes after it in alphabetical order |
| 5 | Compare the name of every other product on page 2, from left to right and from top to bottom, with the name before it, ignoring upper and lower case | Every name on page 2 is the same as the name before it or comes after it in alphabetical order |
