# Requirements: catalog

### REQ-CATALOG-902: Sorting by product name applies to the whole list
- Priority: P2
- Source: Observed
- Rationale: A customer who looks for a product by name relies on the alphabetical order, also after moving to the next page.

**Given** a guest is on the home page (path `/`), no filter is selected and the list has more than one page
**When** the guest selects "Name (A - Z)" in the "Sort" list
**Then** on page 1 the name of every product is the same as the name of the product before it or comes after it in alphabetical order, ignoring upper and lower case
**And** the names on page 2 follow the same order, and the first name on page 2 is the same as the last name on page 1 or comes after it
