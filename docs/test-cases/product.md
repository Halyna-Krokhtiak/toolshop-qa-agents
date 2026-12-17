# Test cases: product

### TC-PRODUCT-001: A product card opens the page with the same name and price
- Requirement: REQ-PRODUCT-001
- Priority: P1
- Type: Positive
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: The first product in the list without the label "Out of stock"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of product cards with names and prices |
| 2 | Find the first card without the label "Out of stock". Note its name as NAME_A and its price as PRICE_A | NAME_A and PRICE_A are noted |
| 3 | Select this card | A page with a path that starts with `/product/` opens and its heading is NAME_A |
| 4 | Read the price on the product page | The price equals PRICE_A |

### TC-PRODUCT-002: A product that is out of stock cannot be added to the cart
- Requirement: REQ-PRODUCT-002
- Priority: P2
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: The first product in the list with the label "Out of stock"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page shows a list of product cards |
| 2 | Find the first card with the label "Out of stock". If page 1 has none, look through the next pages with the page navigation of the list | A card with the label "Out of stock" is visible |
| 3 | Select this card | The product page opens and shows the text "Out of stock" |
| 4 | Look at the button "Add to cart" and at the minus and plus buttons of the quantity, and try to select each of them | All three buttons are disabled |

### TC-PRODUCT-003: The minus button does not reduce the quantity below 1
- Requirement: REQ-PRODUCT-003
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. No filter, search or sort order has been selected.
- Test data: The first product in the list without the label "Out of stock", quantity 1

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` and select the first card without the label "Out of stock" | The product page opens and the quantity field shows 1 |
| 2 | Select the minus button next to the quantity once | The quantity field still shows 1 |
