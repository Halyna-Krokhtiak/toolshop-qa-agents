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

### TC-CATALOG-006: A search without a match says that nothing was found
- Requirement: REQ-CATALOG-005
- Priority: P3
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: Search term "zzqxnothing"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the "Search" field is empty |
| 2 | Type "zzqxnothing" in the "Search" field and select the button "Search" | The heading "Searched for: zzqxnothing" and the texts "0 products found for 'zzqxnothing'" and "There are no products found." are shown |
| 3 | Look at the whole result list | No product card is shown |

### TC-CATALOG-007: Category and brand filters together list only products that meet both
- Requirement: REQ-CATALOG-006
- Priority: P2
- Type: Positive
- Technique: Decision table
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: No fixed names. BRAND_A is the name of the first checkbox under "By brand:" on the site under test. CATEGORY_A is the category label of the first product listed for BRAND_A. Both are noted during the case.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and no checkbox under "By category:" or "By brand:" is selected |
| 2 | Note the name of the first checkbox under "By brand:" as BRAND_A, select this checkbox and wait until the list has been updated (at most 30 seconds) | Only the checkbox BRAND_A is selected and the list shows at least one product |
| 3 | Open the product page of the first listed product by selecting its card, look at the labels under the product name and note the category label as CATEGORY_A | The brand label is BRAND_A and CATEGORY_A is noted |
| 4 | Return to the home page with the Back button of the browser. If the checkbox BRAND_A is not selected, select it again. Wait until the list has been updated (at most 30 seconds) | Only the checkbox BRAND_A is selected and the list shows at least one product |
| 5 | Select the checkbox CATEGORY_A under "By category:" and wait until the list has been updated (at most 30 seconds) | The checkboxes BRAND_A and CATEGORY_A are both selected and the list shows at least one product |
| 6 | Count the products on every page of the filtered list and note the count and the names | The count and the names of all listed products are noted |
| 7 | Open the product page of every counted product by selecting its card, also when two cards have the same name, and look at the labels under the product name. After each product, return to the list with the Back button of the browser, select each of the two checkboxes BRAND_A and CATEGORY_A again if it is not selected, wait until the list has been updated (at most 30 seconds) and, if the list has several pages, go to the page with the next product | Every listed product has the brand label BRAND_A (only products of this brand are listed) and the category label CATEGORY_A under its name. The number of products checked equals the count from step 6 |

### TC-CATALOG-008: Page 2 shows no product from page 1
- Requirement: REQ-CATALOG-007
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: None. The paths are noted during the case. To read the path of a product, point at its card, which is a link, and read the link address that the browser shows. If no address is shown, open the product page, note the path from the address bar and return with the Back button of the browser; if the list then shows another page, select the page you were on again. The path starts with `/product/` and ends with an identifier.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of products and the page navigation below the list offers more than one page |
| 2 | Note the product page path of every product on page 1 as PATHS_1, in the order of the list | One path that starts with `/product/` is noted for every product on page 1 |
| 3 | Select "2" in the page navigation below the list and wait until the list has been updated (at most 30 seconds) | "2" is highlighted in the page navigation and at least one product is shown |
| 4 | Note the product page path of every product on page 2 as PATHS_2 | One path that starts with `/product/` is noted for every product on page 2 |
| 5 | Select "1" in the page navigation, wait until the list has been updated (at most 30 seconds) and compare the path of the first product with the first path in PATHS_1. If it is different, the data was reset during the case: discard all noted paths and repeat the case once from step 1 in a new browser session. If the first path is different again in the repeat, stop, record the case as Blocked and give the reason in the notes | The path of the first product on page 1 is the same as the first path in PATHS_1 |
| 6 | Compare every path in PATHS_2 with all paths in PATHS_1 | Every path in PATHS_2 is different from all paths in PATHS_1 |
