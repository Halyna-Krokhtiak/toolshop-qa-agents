# Requirements: product

### REQ-PRODUCT-001: A product card opens the page of the same product
- Priority: P1
- Source: Observed
- Rationale: If the page shows another product or another price, the customer may buy the wrong item or pay a wrong amount.

**Given** a guest is on the home page (path `/`) and has noted the name and price on the card of the first product without the label "Out of stock"
**When** the guest selects this card
**Then** a product page (path starts with `/product/`) opens and shows the noted name as its heading
**And** the price on the page equals the noted price

### REQ-PRODUCT-002: A product that is out of stock cannot be added to the cart
- Priority: P2
- Source: Observed
- Rationale: The customer must not order something that the shop cannot deliver.

**Given** a guest is on the home page (path `/`) and a product card has the label "Out of stock"
**When** the guest selects this card
**Then** the product page shows the text "Out of stock"
**And** the button "Add to cart" and the minus and plus buttons of the quantity are disabled

### REQ-PRODUCT-003: The quantity cannot be decreased below 1
- Priority: P2
- Source: Observed
- Rationale: An order of zero or fewer items makes no sense and could lead to a wrong total.

**Given** a guest is on the page of a product in stock and the quantity field shows 1
**When** the guest selects the minus button next to the quantity
**Then** the quantity field still shows 1
