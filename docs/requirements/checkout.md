# Requirements: checkout

### REQ-CHECKOUT-001: A guest can continue without an account
- Priority: P1
- Source: Observed
- Rationale: A customer without an account cannot buy if this way is closed.

**Given** a guest has a product in the cart, has selected "Proceed to checkout" in the cart, has opened the tab "Continue as Guest" and has entered the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester"
**When** the guest selects the button "Continue as Guest"
**Then** the text "Continuing as guest: Quinn Tester (quinn.tester@example.com)" is shown
**And** the button "Proceed to checkout" is shown below it

### REQ-CHECKOUT-002: A malformed guest email is reported
- Priority: P2
- Source: Observed
- Rationale: The shop has no other way to reach a guest, so a mistake in the address must be noticed before the order.

**Given** a guest is on the checkout step "Sign in", tab "Continue as Guest", and has entered the email "quinn.example.com" (no @ sign), the first name "Quinn" and the last name "Tester"
**When** the guest selects the button "Continue as Guest"
**Then** the message "Email format is invalid" is shown under the "Email address *" field
**And** the form "Continue as Guest" is still shown

### REQ-CHECKOUT-003: The billing address cannot be submitted without a city
- Priority: P2
- Source: Observed
- Rationale: An order with an incomplete address cannot be delivered.

**Given** a guest is on the checkout step "Billing Address", all fields are filled in and the button "Proceed to checkout" is enabled
**When** the guest clears the field "City"
**Then** the button "Proceed to checkout" is disabled

### REQ-CHECKOUT-004: A guest can complete an order with cash on delivery
- Priority: P1
- Source: Observed
- Rationale: This is the last step of the purchase. Without a confirmation the customer does not know whether the order exists.

**Given** a guest has a product in the cart, has passed the billing step with the country "Austria", postal code "1010", house number "42" and the street, city and state that the form filled in, has chosen "Cash on Delivery" and has selected "Check payment"
**When** the guest selects "Confirm"
**Then** a text that starts with "Thanks for your order! Your invoice number is INV-" and ends with a number is shown
**And** the cart icon is no longer shown in the header

### REQ-CHECKOUT-005: A rejected order is explained to the customer
- Priority: P1
- Source: Expected standard
- Rationale: The site shows no reaction when it rejects an order. The customer cannot finish the purchase and does not learn why, or believes that the order was placed.

**Given** a guest has a product in the cart, has passed the billing step with the country "Austria", postal code "1010", house number "42", the street and state that the form filled in and the city changed to "Wien", has chosen "Cash on Delivery" and has selected "Check payment"
**When** the guest selects "Confirm"
**Then** either a text that starts with "Thanks for your order!" or an error message that names the address as the problem is shown

### REQ-CHECKOUT-006: The payment step shows the amount to pay
- Priority: P2
- Source: Expected standard
- Rationale: The customer must see the final amount before agreeing to pay. The site shows it only in the cart, three steps earlier.

**Given** a guest has noted the cart "Total" and is on the checkout step "Billing Address" with all fields filled in
**When** the guest selects "Proceed to checkout"
**Then** the step "Payment" is shown and displays an amount equal to the noted cart "Total"

### REQ-CHECKOUT-007: An empty guest form does not let the guest continue
- Priority: P2
- Source: Observed
- Rationale: The shop cannot process an order without knowing who placed it, and the customer must see which fields are missing.

**Given** a guest has a product in the cart and is on the checkout step "Sign in", tab "Continue as Guest", with all three fields empty
**When** the guest selects the button "Continue as Guest"
**Then** "Email is required" is shown under "Email address *", "First name is required" under "First name *" and "Last name is required" under "Last name *"
**And** the form "Continue as Guest" is still shown and the text "Continuing as guest:" is not shown
