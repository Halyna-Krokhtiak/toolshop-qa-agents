# Test cases: checkout

### TC-CHECKOUT-001: A guest continues to checkout without an account
- Requirement: REQ-CHECKOUT-001
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Email "quinn.tester@example.com", first name "Quinn", last name "Tester"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, then select "Proceed to checkout" in the cart | The checkout step "Sign in" is shown with the tab "Continue as Guest" |
| 3 | Open the tab "Continue as Guest" and enter the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester" | The three fields show the entered values |
| 4 | Select the button "Continue as Guest" | The text "Continuing as guest: Quinn Tester (quinn.tester@example.com)" is shown and the button "Proceed to checkout" is shown below it |

### TC-CHECKOUT-002: A guest email without an @ sign is reported
- Requirement: REQ-CHECKOUT-002
- Priority: P2
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Email "quinn.example.com" (no @ sign), first name "Quinn", last name "Tester"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, then select "Proceed to checkout" in the cart | The checkout step "Sign in" is shown with the tab "Continue as Guest" |
| 3 | Open the tab "Continue as Guest" and enter the email "quinn.example.com", the first name "Quinn" and the last name "Tester" | The three fields show the entered values |
| 4 | Select the button "Continue as Guest" | The message "Email format is invalid" is shown under the "Email address *" field and the form "Continue as Guest" is still shown |

### TC-CHECKOUT-003: The billing address cannot be submitted without a city
- Requirement: REQ-CHECKOUT-003
- Priority: P2
- Type: Negative
- Technique: Decision table
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Guest: email "quinn.tester@example.com", first name "Quinn", last name "Tester". Address: country "Austria", postal code "1010", house number "42", and the street, city and state that the form fills in

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, select "Proceed to checkout" in the cart and open the tab "Continue as Guest" | The form "Continue as Guest" is shown |
| 3 | Enter the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester", select the button "Continue as Guest" and then select "Proceed to checkout" | The step "Billing Address" is shown |
| 4 | Choose the country "Austria", enter the postal code "1010" and the house number "42", press the Tab key and wait until the form has filled in the street, the city and the state (at most 30 seconds) | All fields are filled in and the button "Proceed to checkout" is enabled |
| 5 | Delete the whole text in the field "City" and press the Tab key | The field "City" is empty and the button "Proceed to checkout" is disabled |

### TC-CHECKOUT-004: A guest completes an order with cash on delivery
- Requirement: REQ-CHECKOUT-004
- Priority: P1
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Guest: email "quinn.tester@example.com", first name "Quinn", last name "Tester". Address: country "Austria", postal code "1010", house number "42", and the street, city and state that the form fills in. Payment method "Cash on Delivery". This case submits one order per attempt.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, select "Proceed to checkout" in the cart and open the tab "Continue as Guest" | The form "Continue as Guest" is shown |
| 3 | Enter the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester", select the button "Continue as Guest" and then select "Proceed to checkout" | The step "Billing Address" is shown |
| 4 | Choose the country "Austria", enter the postal code "1010" and the house number "42", press the Tab key and wait until the form has filled in the street, the city and the state (at most 30 seconds). Do not change the filled-in values | All fields are filled in and the button "Proceed to checkout" is enabled |
| 5 | Select "Proceed to checkout" | The step "Payment" is shown |
| 6 | Choose the payment method "Cash on Delivery" and select "Check payment" | The button "Confirm" can be selected |
| 7 | Select "Confirm" once and wait for the answer (at most 30 seconds) | A text that starts with "Thanks for your order! Your invoice number is INV-" and ends with a number is shown |
| 8 | Look at the header | The cart icon is no longer shown in the header |

### TC-CHECKOUT-005: An order with the city "Wien" is confirmed or its rejection is explained
- Requirement: REQ-CHECKOUT-005
- Priority: P1
- Type: Negative
- Technique: Error guessing
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Guest: email "quinn.tester@example.com", first name "Quinn", last name "Tester". Address: country "Austria", postal code "1010", house number "42", the street and state that the form fills in, city "Wien". Payment method "Cash on Delivery". This case submits one order per attempt.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, select "Proceed to checkout" in the cart and open the tab "Continue as Guest" | The form "Continue as Guest" is shown |
| 3 | Enter the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester", select the button "Continue as Guest" and then select "Proceed to checkout" | The step "Billing Address" is shown |
| 4 | Choose the country "Austria", enter the postal code "1010" and the house number "42", press the Tab key and wait until the form has filled in the street, the city and the state (at most 30 seconds) | All fields are filled in |
| 5 | Replace the text in the field "City" with "Wien" and press the Tab key | The field "City" shows "Wien", the street and the state are still filled in and the button "Proceed to checkout" is enabled |
| 6 | Select "Proceed to checkout" | The step "Payment" is shown |
| 7 | Choose the payment method "Cash on Delivery" and select "Check payment" | The button "Confirm" can be selected |
| 8 | Select "Confirm" once and wait for the answer (at most 30 seconds) | Either a text that starts with "Thanks for your order!" or an error message that names the address as the problem is shown |

### TC-CHECKOUT-006: The payment step shows the cart total as the amount to pay
- Requirement: REQ-CHECKOUT-006
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 2, so that the total differs from the price of one item. Guest: email "quinn.tester@example.com", first name "Quinn", last name "Tester". Address: country "Austria", postal code "1010", house number "42", and the street, city and state that the form fills in. No order is submitted.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock", select the plus button next to the quantity once and select "Add to cart" once | The cart icon in the header shows the number 2 |
| 2 | Select the cart icon in the header and note the cart "Total" below the lines as CART_TOTAL | The cart (path `/checkout`) shows one line with quantity 2, and CART_TOTAL is noted |
| 3 | Select "Proceed to checkout" in the cart and open the tab "Continue as Guest" | The form "Continue as Guest" is shown |
| 4 | Enter the email "quinn.tester@example.com", the first name "Quinn" and the last name "Tester", select the button "Continue as Guest" and then select "Proceed to checkout" | The step "Billing Address" is shown |
| 5 | Choose the country "Austria", enter the postal code "1010" and the house number "42", press the Tab key and wait until the form has filled in the street, the city and the state (at most 30 seconds) | All fields are filled in and the button "Proceed to checkout" is enabled |
| 6 | Select "Proceed to checkout" | The step "Payment" is shown |
| 7 | Look for an amount on the whole step "Payment" and compare it with CART_TOTAL. Do not select "Check payment" or "Confirm" | The step "Payment" displays an amount equal to CART_TOTAL |

### TC-CHECKOUT-007: An empty guest form reports every field and does not continue
- Requirement: REQ-CHECKOUT-007
- Priority: P2
- Type: Negative
- Technique: Decision table
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: The first product in the list without the label "Out of stock", quantity 1. Email, first name and last name empty

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/`, select the first card without the label "Out of stock" and select "Add to cart" once | The cart icon in the header shows the number 1 |
| 2 | Select the cart icon in the header, select "Proceed to checkout" in the cart and open the tab "Continue as Guest" | The form "Continue as Guest" is shown and the fields "Email address *", "First name *" and "Last name *" are empty |
| 3 | Leave all three fields empty, select the button "Continue as Guest" and look under the "Email address *" field | The message "Email is required" is shown under the "Email address *" field |
| 4 | Look under the "First name *" field | The message "First name is required" is shown under the "First name *" field |
| 5 | Look under the "Last name *" field | The message "Last name is required" is shown under the "Last name *" field |
| 6 | Look at the whole checkout step | The form "Continue as Guest" is still shown and the text "Continuing as guest:" is not shown |
