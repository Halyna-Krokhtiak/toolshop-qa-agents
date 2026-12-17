# Requirements: cart

### REQ-CART-001: Adding a product puts the chosen quantity in the cart
- Priority: P1
- Source: Observed
- Rationale: The customer must get the number of items that was chosen, otherwise the order and its amount are wrong.

**Given** a guest with an empty cart is on the page of a product in stock and the quantity field shows 2
**When** the guest selects "Add to cart"
**Then** the message "Product added to shopping cart." is shown
**And** the cart icon in the header shows the number 2

### REQ-CART-002: The cart uses the price from the product page
- Priority: P1
- Source: Observed
- Rationale: A price that changes on the way to the cart means that the customer pays a wrong amount.

**Given** a guest has noted the name and price on the page of a product in stock and has added 2 items of it to an empty cart
**When** the guest selects the cart icon in the header
**Then** the cart (path `/checkout`) shows one line with the noted name, quantity 2 and the noted price in the column "Price"
**And** the amount in the column "Total" of this line equals the noted price multiplied by 2

### REQ-CART-003: A new quantity recalculates the totals
- Priority: P1
- Source: Observed
- Rationale: The customer decides on the purchase by the total, so it must follow every change.

**Given** the cart (path `/checkout`) contains two different products with quantity 1 each
**When** the guest changes the quantity of the first product to 5 and leaves the field with the Tab key
**Then** the message "Product quantity updated." is shown and the "Total" of the first line equals its price multiplied by 5
**And** the cart "Total" below the lines equals the sum of both line totals

### REQ-CART-004: A quantity below 1 is not accepted in the cart
- Priority: P1
- Source: Observed
- Rationale: A zero or negative quantity would reduce the amount of the order.

**Given** the cart (path `/checkout`) contains one product with quantity 2
**When** the guest changes the quantity to -3 and leaves the field with the Tab key
**Then** the quantity field shows 1
**And** the line "Total" and the cart "Total" both equal the price of one item

### REQ-CART-005: A quantity above 99 is limited to 99
- Priority: P2
- Source: Observed
- Rationale: A typing mistake must not create a very large order, and the customer must learn about the limit.

**Given** the cart (path `/checkout`) contains one product with quantity 1
**When** the guest changes the quantity to 1000 and leaves the field with the Tab key
**Then** the message "You can order at most 99 of this product." is shown and the quantity field shows 99
**And** the line "Total" equals the price multiplied by 99

### REQ-CART-006: Removing a product takes it out of the cart and the total
- Priority: P1
- Source: Observed
- Rationale: The customer must not pay for a product that was removed.

**Given** the cart (path `/checkout`) contains two different products
**When** the guest selects the red button with the cross in the line of the second product
**Then** the message "Product deleted." is shown and only the first product is listed
**And** the cart "Total" equals the line "Total" of the first product

### REQ-CART-007: The cart keeps its content after a reload
- Priority: P2
- Source: Observed
- Rationale: A customer who reloads the page must not have to collect the products again.

**Given** the cart (path `/checkout`) contains two different products and the guest has noted their names, quantities and the cart "Total"
**When** the guest reloads the page
**Then** the cart shows the noted names, quantities and "Total"

### REQ-CART-008: Removing the last product leaves an empty cart
- Priority: P2
- Source: Observed
- Rationale: The customer must see that nothing is left to order, and must not be able to continue to checkout without a product.

**Given** the cart (path `/checkout`) contains exactly one product
**When** the guest selects the red button with the cross in the line of this product
**Then** the text "The cart is empty. Nothing to display." is shown instead of the product list
**And** the button "Proceed to checkout" and the cart icon in the header are no longer shown
