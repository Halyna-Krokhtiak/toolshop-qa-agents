# Open questions

### OQ-001: Should the sign-in form tell the customer the required password length?
- Requirement: REQ-AUTH-008
- Observed: A two-character password gives "Password length is invalid"; three characters give no password message. The limit is not stated anywhere on the form.
- Expected: The requirement records the current text. Common practice is to name the limit in the message, or not to check length at sign-in at all. The owner should confirm the minimum of three characters and the text.

### OQ-002: What do the signed-in header and the sign-out option look like?
- Requirement: REQ-AUTH-007, REQ-AUTH-009
- Observed: Not observed, because account passwords are not typed on the public site.
- Expected: The requirements follow common practice: after sign-in the header no longer shows "Sign in", and after sign-out it shows "Sign in" again. The exact name and place of the sign-out option, and the page shown after sign-in, need confirmation.

### OQ-003: Should the button that reveals the password have a name?
- Requirement: REQ-AUTH-010
- Observed: The eye button next to the password field shows the typed password as plain text when selected. It has only an icon: no visible text, and no name in the accessibility tree.
- Expected: The requirement covers only what the button does. Common practice is to give such a button a name, for example "Show password", so that screen reader users can use it.

### OQ-004: Why does the list ignore the price range after several changes in a row?
- Requirement: REQ-CATALOG-003
- Observed: The upper handle was moved with the keyboard by several key presses in a row, twice. The slider showed 1 - 20 and 1 - 21, but a product above $40 was still listed 4 and 8 seconds later. After one more change (a new sort order) all prices on the first page were within the range.
- Expected: The list always matches the range that the slider shows, no matter how it was moved. Dragging with the mouse was not tried.

### OQ-005: Should the "X" button next to the search field also reset the sort order?
- Requirement: REQ-CATALOG-001
- Observed: After "X" the products return to the default order, but the "Sort" list still shows "Price (High - Low)". A search also clears the selected category and brand without a notice.
- Expected: The list is in the order that "Sort" shows, or "Sort" becomes empty. Common practice is that a visible setting matches the result. No separate requirement was written.

### OQ-006: Should a quantity below 1 be changed to 1 without an explanation?
- Requirement: REQ-CART-004
- Observed: In the cart, 0 and -3 become 1 and the message is "Product quantity updated.". On the product page, 0 becomes 1 and one item is added to the cart.
- Expected: The requirement records that the quantity never falls below 1. Common practice is to tell the customer about the change, as the site does for more than 99 items, or to offer removal for 0.

### OQ-007: Why is the city "Wien" rejected, and why does the customer see nothing?
- Requirement: REQ-CHECKOUT-005
- Observed: With country Austria, postal code 1010 and city "Wien", the button "Confirm" had no visible effect. The answer of the server was "The city does not belong to the selected country." The page still showed "Payment was successful". Selecting the step "Billing Address" did not open it, so the address could be changed only after a reload and a new start.
- Expected: The real city is accepted, or the customer sees an error message and can return to the address. The owner should decide which cities are valid and the exact text.

### OQ-008: Should the address that the form fills in match the postal code?
- Requirement: REQ-CHECKOUT-004
- Observed: For Austria, 1010 and house number 42 the form filled in the city "Mittersill" and the state "Vorarlberg". The postal code 1010 belongs to Vienna. The order with this address was accepted.
- Expected: Common practice is to fill in the real address or to leave the fields empty. This may be invented data of the demo shop; the requirement uses the filled-in values only to reach the confirmation.

### OQ-009: Should the payment step show the amount to pay?
- Requirement: REQ-CHECKOUT-006
- Observed: The step "Payment" shows only the payment method. The confirmation shows the invoice number, but no amount.
- Expected: The customer sees the final amount before confirming. This is common practice in online shops.

### OQ-010: Is "Payment was successful" the right text for cash on delivery?
- Requirement: REQ-CHECKOUT-004
- Observed: After "Check payment" the page shows "Payment was successful", although nothing has been paid and the order is placed only with "Confirm".
- Expected: A text that does not claim a payment and tells the customer to confirm the order. The requirement does not depend on this text.

### OQ-011: Should an empty cart always show a message?
- Requirement: REQ-CART-006
- Observed: After the last product is removed, the text "The cart is empty. Nothing to display." is shown. When the path `/checkout` is opened without a cart, only the step bar is shown and the rest is blank.
- Expected: The same message in both cases. No separate requirement was written.

### OQ-012: What attachment does the contact form accept?
- Requirement: REQ-CONTACT-001
- Observed: The form says "Only files with the txt extension are allowed, and files must be 0kb." No file was attached.
- Expected: Common practice is a maximum size above zero. The owner should confirm the limit; no requirement was written for attachments.
