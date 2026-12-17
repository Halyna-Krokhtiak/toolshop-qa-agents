# Test cases: cart

### TC-CART-001: Adding two items puts two items in the cart
- Requirement: REQ-CART-001
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 2 set with the plus button

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` and select the first card without the label "Out of stock" | The product page opens and the quantity field shows 1 |
| 2 | Select the plus button next to the quantity once | The quantity field shows 2 |
| 3 | Select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 4 | Look at the cart icon in the header | The cart icon shows the number 2 |

### TC-CART-002: The cart line uses the name and price of the product page
- Requirement: REQ-CART-002
- Priority: P1
- Type: Positive
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 2 typed in the quantity field

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` and select the first card without the label "Out of stock" | The product page opens |
| 2 | Note the product name as NAME_A and the price as PRICE_A | NAME_A and PRICE_A are noted |
| 3 | Replace the value in the quantity field with 2 by typing it, then select "Add to cart" once | The cart icon in the header shows the number 2 |
| 4 | Select the cart icon in the header | The cart (path `/checkout`) shows exactly one line, with the name NAME_A, quantity 2 and PRICE_A in the column "Price" |
| 5 | Calculate PRICE_A × 2 and compare it with the column "Total" of this line | The line "Total" equals PRICE_A × 2 |

### TC-CART-003: Raising a quantity recalculates the line total and the cart total
- Requirement: REQ-CART-003
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first two different products in the list without the label "Out of stock", quantity 1 each. New quantity of the first cart line: 5

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Return to the home page with the Back button of the browser, select the second card without the label "Out of stock" and select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 3 | Select the cart icon in the header. Note the price in the first line as PRICE_A and the "Total" of the second line as TOTAL_B | The cart (path `/checkout`) shows two lines with different products and quantity 1 each |
| 4 | Replace the quantity in the first line with 5 and press the Tab key | The message "Product quantity updated." is shown and the "Total" of the first line equals PRICE_A × 5 |
| 5 | Calculate PRICE_A × 5 + TOTAL_B and compare it with the cart "Total" below the lines | The cart "Total" equals PRICE_A × 5 + TOTAL_B |

### TC-CART-004: A negative quantity is changed to 1
- Requirement: REQ-CART-004
- Priority: P1
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 2. New quantity: -3

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select the plus button next to the quantity once | The product page is shown and the quantity field shows 2 |
| 2 | Select "Add to cart" once, then select the cart icon in the header. Note the value in the column "Price" as PRICE_A | The cart (path `/checkout`) shows one line with quantity 2 |
| 3 | Replace the quantity with -3 and press the Tab key | The quantity field shows 1 |
| 4 | Compare the line "Total" and the cart "Total" below the lines with PRICE_A | The line "Total" and the cart "Total" both equal PRICE_A |

### TC-CART-005: The quantity 0 is changed to 1
- Requirement: REQ-CART-004
- Priority: P1
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 2. New quantity: 0 (the highest whole number below 1)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select the plus button next to the quantity once | The product page is shown and the quantity field shows 2 |
| 2 | Select "Add to cart" once, then select the cart icon in the header. Note the value in the column "Price" as PRICE_A | The cart (path `/checkout`) shows one line with quantity 2 |
| 3 | Replace the quantity with 0 and press the Tab key | The quantity field shows 1 |
| 4 | Compare the line "Total" and the cart "Total" below the lines with PRICE_A | The line "Total" and the cart "Total" both equal PRICE_A |

### TC-CART-006: A quantity of 1000 is limited to 99
- Requirement: REQ-CART-005
- Priority: P2
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 1. New quantity: 1000

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header. Note the value in the column "Price" as PRICE_A | The cart (path `/checkout`) shows one line with quantity 1 |
| 3 | Replace the quantity with 1000 and press the Tab key | The message "You can order at most 99 of this product." is shown and the quantity field shows 99 |
| 4 | Calculate PRICE_A × 99 and compare it with the line "Total" | The line "Total" equals PRICE_A × 99 |

### TC-CART-007: A quantity of 100 is limited to 99
- Requirement: REQ-CART-005
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 1. New quantity: 100 (the lowest whole number above the limit)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header. Note the value in the column "Price" as PRICE_A | The cart (path `/checkout`) shows one line with quantity 1 |
| 3 | Replace the quantity with 100 and press the Tab key | The message "You can order at most 99 of this product." is shown and the quantity field shows 99 |
| 4 | Calculate PRICE_A × 99 and compare it with the line "Total" | The line "Total" equals PRICE_A × 99 |

### TC-CART-008: The highest allowed quantity 99 is accepted and calculated
- Requirement: REQ-CART-003, REQ-CART-005
- Priority: P1
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first two different products in the list without the label "Out of stock", quantity 1 each. New quantity of the first cart line: 99 (the highest allowed)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Return to the home page with the Back button of the browser, select the second card without the label "Out of stock" and select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 3 | Select the cart icon in the header. Note the price in the first line as PRICE_A and the "Total" of the second line as TOTAL_B | The cart (path `/checkout`) shows two lines with different products and quantity 1 each |
| 4 | Replace the quantity in the first line with 99 and press the Tab key | The message "Product quantity updated." is shown and the quantity field shows 99 |
| 5 | Calculate PRICE_A × 99 and PRICE_A × 99 + TOTAL_B. Compare them with the "Total" of the first line and the cart "Total" below the lines | The "Total" of the first line equals PRICE_A × 99 and the cart "Total" equals PRICE_A × 99 + TOTAL_B |

### TC-CART-009: Removing the second product takes it out of the cart and the total
- Requirement: REQ-CART-006
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first two different products in the list without the label "Out of stock", quantity 2 of the first and 1 of the second

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock", select the plus button next to the quantity once and select "Add to cart" once | The cart icon in the header shows the number 2 |
| 2 | Return to the home page with the Back button of the browser, select the second card without the label "Out of stock" and select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 3 | Select the cart icon in the header. Note the name and the "Total" of the first line as NAME_A and TOTAL_A | The cart (path `/checkout`) shows two lines with different products |
| 4 | Select the red button with the cross in the second line | The message "Product deleted." is shown and the cart lists only NAME_A |
| 5 | Compare the cart "Total" below the lines with the "Total" of the remaining line and with TOTAL_A | The cart "Total" equals the "Total" of the remaining line, which is still TOTAL_A |

### TC-CART-010: The cart keeps products, changed quantities and total after a reload
- Requirement: REQ-CART-007
- Priority: P2
- Type: Positive
- Technique: Error guessing
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first two different products in the list without the label "Out of stock", quantity 1 each. New quantity of the first cart line: 3

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Return to the home page with the Back button of the browser, select the second card without the label "Out of stock" and select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 3 | Select the cart icon in the header, replace the quantity in the first line with 3 and press the Tab key | The cart (path `/checkout`) shows two lines with different products and the message "Product quantity updated." is shown |
| 4 | Note the name and quantity of both lines and the cart "Total" below the lines | Both names, both quantities and the cart "Total" are noted |
| 5 | Reload the cart without the F5 key: in the same tab open the blank page `about:blank`, then open `<base URL>/checkout` again, so that the page is loaded completely anew | The cart shows the same two names, the same quantities and the same cart "Total" as noted in step 4 |

### TC-CART-011: Lowering a quantity reduces the line total and the cart total
- Requirement: REQ-CART-003
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first two different products in the list without the label "Out of stock", quantity 1 each. Quantity of the second cart line: first 4, then 2

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Return to the home page with the Back button of the browser, select the second card without the label "Out of stock" and select "Add to cart" once | The message "Product added to shopping cart." is shown |
| 3 | Select the cart icon in the header. Note the "Total" of the first line as TOTAL_A and the price in the second line as PRICE_B | The cart (path `/checkout`) shows two lines with different products and quantity 1 each |
| 4 | Replace the quantity in the second line with 4 and press the Tab key | The "Total" of the second line equals PRICE_B × 4 |
| 5 | Replace the quantity in the second line with 2 and press the Tab key | The "Total" of the second line equals PRICE_B × 2 |
| 6 | Calculate TOTAL_A + PRICE_B × 2 and compare it with the cart "Total" below the lines | The cart "Total" equals TOTAL_A + PRICE_B × 2 |

### TC-CART-012: Removing the last product leaves an empty cart
- Requirement: REQ-CART-008
- Priority: P2
- Type: Boundary
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty.
- Test data: The first product in the list without the label "Out of stock", quantity 1

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header | The cart (path `/checkout`) shows exactly one line and the button "Proceed to checkout" |
| 3 | Select the red button with the cross in this line | The text "The cart is empty. Nothing to display." is shown instead of the product list |
| 4 | Look at the whole page and the header | The button "Proceed to checkout" and the cart icon in the header are no longer shown |
