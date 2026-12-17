# Test cases: catalog

### TC-CATALOG-001: Sorting by price from low to high continues on page 2
- Requirement: REQ-CATALOG-001
- Priority: P2
- Type: Positive
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Sort order "Price (Low - High)"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products with prices, and the page navigation of the list offers more than one page |
| 2 | Select "Price (Low - High)" in the "Sort" list, wait until the list has been updated (at most 30 seconds) and note the price of every product on page 1 from left to right and from top to bottom | The price of every product on page 1 is equal to or higher than the price of the product before it |
| 3 | Note the price of the last product on page 1 as LAST_PRICE_1 | LAST_PRICE_1 is noted |
| 4 | Go to page 2 with the page navigation of the list and compare the price of the first product with LAST_PRICE_1 | The first price on page 2 is equal to or higher than LAST_PRICE_1 |

### TC-CATALOG-002: The category filter "Hammer" lists only hammers
- Requirement: REQ-CATALOG-002
- Priority: P2
- Type: Positive
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Category "Hammer"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the checkbox "Hammer" under "By category:" is not selected |
| 2 | Select the checkbox "Hammer" under "By category:" and wait until the list has been updated (at most 30 seconds) | The checkbox "Hammer" is selected and the list shows at least one product |
| 3 | Note the name of every product on every page of the filtered list | The names of all listed products are noted |
| 4 | Open the product page of every noted product by selecting its card and look at the category label under the product name. Return to the list with the Back button of the browser after each product; if the checkbox "Hammer" is no longer selected, select it again | Every noted product has the category label "Hammer" under its name |

### TC-CATALOG-003: The price range set with the mouse limits every listed product
- Requirement: REQ-CATALOG-003
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Price range 1 to 20, set by dragging with the mouse

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the "Price Range" slider shows 1 and 100 |
| 2 | Press the mouse button on the upper (right) handle of the slider, drag it to the left until the slider shows 20 and release the mouse button. Do not use the keyboard | The slider shows 1 and 20 |
| 3 | Wait until the list has been updated (at most 30 seconds) and read the price of every product on every page of the list | Every product on every page has a price from $1.00 to $20.00, both included |

### TC-CATALOG-004: The price range set with the keyboard limits every listed product
- Requirement: REQ-CATALOG-003
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Price range 1 to 20, set with the arrow keys

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the "Price Range" slider shows 1 and 100 |
| 2 | Press the Tab key until the upper (right) handle of the slider has the focus, then press the Left Arrow key repeatedly until the slider shows 20. Do not use the mouse | The slider shows 1 and 20 |
| 3 | Wait until the list has been updated (at most 30 seconds) and read the price of every product on every page of the list | Every product on every page has a price from $1.00 to $20.00, both included |

### TC-CATALOG-005: Search lists only matching products and shows their number
- Requirement: REQ-CATALOG-004
- Priority: P2
- Type: Positive
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Search term "saw"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the "Search" field is empty |
| 2 | Type "saw" in the "Search" field and select the button "Search" | The heading "Searched for: saw" is shown |
| 3 | Read the name of every product on every page of the result list | The name of every listed product contains "saw" in upper or lower case |
| 4 | Count the listed products on all pages of the result list and compare the count with the number in the text "products found for 'saw'" | The number in the text equals the number of listed products |
