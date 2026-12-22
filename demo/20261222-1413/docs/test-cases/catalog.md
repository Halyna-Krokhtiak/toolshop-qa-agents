# Test cases: catalog

### TC-CATALOG-903: Sorting by name A - Z orders products across pages 1 and 2
- Requirement: REQ-CATALOG-902
- Priority: P2
- Type: Positive
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Sort option "Name (A - Z)". Product names are recorded during the test. Compare names in alphabetical order, ignoring upper and lower case.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` and do not select any filter | The home page shows a list of products, the "Sort" list and page controls with at least pages 1 and 2 |
| 2 | Select "Name (A - Z)" in the "Sort" list and wait until the product list has finished updating | "Name (A - Z)" is selected in the "Sort" list and page 1 of the products is shown |
| 3 | Write down the names of all products on page 1, in the order shown (left to right, then top to bottom). Note the last name as LAST_1. Compare each name with the one before it | Every name on page 1, from the second to the last, is the same as the name before it or comes after it in alphabetical order |
| 4 | Open page 2 with the page controls and wait until the product list has finished updating | Page 2 is the current page in the page controls and its products are shown |
| 5 | Write down the names of all products on page 2, in the order shown. Note the first name as FIRST_2. Compare each name with the one before it | Every name on page 2, from the second to the last, is the same as the name before it or comes after it in alphabetical order |
| 6 | Compare FIRST_2 with LAST_1 | FIRST_2 is the same as LAST_1 or comes after it in alphabetical order |
