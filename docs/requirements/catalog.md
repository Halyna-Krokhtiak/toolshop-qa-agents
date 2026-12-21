# Requirements: catalog

### REQ-CATALOG-001: Sorting by price applies to the whole list
- Priority: P2
- Source: Observed
- Rationale: A customer who looks for the cheapest product relies on the order, also after moving to the next page.

**Given** a guest is on the home page (path `/`), no filter is selected and the list has more than one page
**When** the guest selects "Price (Low - High)" in the "Sort" list
**Then** on page 1 the price of every product is equal to or higher than the price of the product before it
**And** the first price on page 2 is equal to or higher than the last price on page 1

### REQ-CATALOG-002: The category filter shows only products of that category
- Priority: P2
- Source: Expected standard
- Rationale: Wrong products in a filtered list waste the customer's time and can lead to a wrong purchase. The filtered list was seen, but the category label was not checked on every product page.

**Given** a guest is on the home page (path `/`) and no filter is selected
**When** the guest selects the checkbox "Hammer" under "By category:"
**Then** every product in the list has the category label "Hammer" under its name on its product page

### REQ-CATALOG-003: The price range limits every listed product
- Priority: P2
- Source: Expected standard
- Rationale: A customer with a fixed budget must not see products outside it. The site does this after a single change, but not after several changes in a row.

**Given** a guest is on the home page (path `/`) and the "Price Range" slider shows 1 and 100
**When** the guest moves the upper handle of the slider to 20
**Then** every product on every page of the list has a price from $1.00 to $20.00, both included

### REQ-CATALOG-004: Search returns only products that match the term
- Priority: P2
- Source: Observed
- Rationale: Search is the shortest way to a known product, so unrelated results hide what the customer needs.

**Given** a guest is on the home page (path `/`) and has typed "saw" in the "Search" field
**When** the guest selects the button "Search"
**Then** the heading "Searched for: saw" is shown and the name of every listed product contains "saw" in upper or lower case
**And** the number in the text "products found for 'saw'" equals the number of listed products

### REQ-CATALOG-005: A search without a match says so
- Priority: P3
- Source: Observed
- Rationale: Without a message the customer cannot tell an empty result from a page that has not loaded.

**Given** a guest is on the home page (path `/`) and has typed "zzqxnothing" in the "Search" field
**When** the guest selects the button "Search"
**Then** the heading "Searched for: zzqxnothing" and the texts "0 products found for 'zzqxnothing'" and "There are no products found." are shown
**And** no product card is shown

### REQ-CATALOG-006: Category and brand filters apply together
- Priority: P2
- Source: Observed
- Rationale: A customer who narrows the list by two conditions must not get products that meet only one of them. Names do not prove the category or brand, so each product is checked by the two labels on its own page.

**Given** a guest is on the home page (path `/`), only the first checkbox under "By brand:" is selected (its name is noted as BRAND_A), the list shows products, and the category label under the product name on the product page of the first listed product is noted as CATEGORY_A
**When** the guest selects the checkbox named CATEGORY_A under "By category:"
**Then** the list shows at least one product, and the product page of every product on every page of the list has both labels CATEGORY_A and BRAND_A under the product name

### REQ-CATALOG-007: The second page shows other products than the first
- Priority: P2
- Source: Observed
- Rationale: If products repeat, others are missing and the customer cannot find them. Two different products may have the same name, so products are compared by the path of their product page (`/product/` and an identifier), which is unique for each product.

**Given** a guest is on the home page (path `/`), no filter or sort order is selected, the list has more than one page and the guest has noted the product page path of every product on page 1
**When** the guest selects "2" in the page navigation below the list
**Then** "2" is highlighted in the page navigation and at least one product is shown
**And** the product page path of every product on page 2 is different from all the noted paths
