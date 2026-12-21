# Requirements: catalog

### REQ-CATALOG-901: Clearing a category filter brings back the full product list
- Priority: P2
- Source: Observed
- Rationale: A customer who has finished with one category must be able to see all products again. If some stay hidden, the customer may think that the shop does not sell them.

**Given** a guest is on the home page (path `/`) with no filter, search or sort order selected, has noted the names of the products on page 1 in order and the highest page number in the page navigation below the list, and has then selected the checkbox "Hammer" under "By category:", after which the list shows other products than the noted ones
**When** the guest clears the checkbox "Hammer"
**Then** page 1 of the list shows the noted product names in the noted order
**And** the highest page number in the page navigation is the same as the noted one

### REQ-CATALOG-902: Sorting by product name applies to the whole list
- Priority: P2
- Source: Observed
- Rationale: A customer who looks for a product by name relies on the alphabetical order, also after moving to the next page.

**Given** a guest is on the home page (path `/`), no filter is selected and the list has more than one page
**When** the guest selects "Name (A - Z)" in the "Sort" list
**Then** on page 1 the name of every product is the same as the name of the product before it or comes after it in alphabetical order, ignoring upper and lower case
**And** the names on page 2 follow the same order, and the first name on page 2 is the same as the last name on page 1 or comes after it
