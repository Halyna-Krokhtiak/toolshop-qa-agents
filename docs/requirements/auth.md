# Requirements: auth

### REQ-AUTH-001: The header link opens the sign-in form
- Priority: P2
- Source: Observed
- Rationale: A customer who wants to use an account must be able to find the form from the shop itself.

**Given** a guest is on the home page
**When** the guest selects "Sign in" in the header
**Then** the sign-in page (path `/auth/login`) opens with the heading "Login"
**And** the form shows the fields "Email address *" and "Password *", the button "Login" and the links "Register your account" and "Forgot your Password?"

### REQ-AUTH-002: Empty required fields are reported
- Priority: P2
- Source: Observed
- Rationale: The customer must see which fields are missing instead of a general failure.

**Given** a guest is on the sign-in page and both fields are empty
**When** the guest selects "Login"
**Then** the message "Email is required" is shown under the "Email address *" field
**And** the message "Password is required" is shown under the "Password *" field

### REQ-AUTH-003: A malformed email is reported
- Priority: P2
- Source: Observed
- Rationale: The customer must notice a typing mistake in the address before the data is sent.

**Given** a guest is on the sign-in page, the email field contains "qa.guest.example.com" (no @ sign) and the password field contains the three characters "abc"
**When** the guest selects "Login"
**Then** the message "Email format is invalid" is shown under the "Email address *" field
**And** no message is shown under the "Password *" field

### REQ-AUTH-004: The typed password is masked
- Priority: P2
- Source: Observed
- Rationale: People near the screen must not be able to read the password.

**Given** a guest is on the sign-in page and has selected neither the page's eye button (to the right of the "Password *" field, outside it) nor the reveal icon that Microsoft Edge may show inside the field
**When** the guest types the invented password "Invented-Pass-482" in the "Password *" field
**Then** the field shows one dot for each character and none of the typed characters can be read

### REQ-AUTH-005: Sign-in with an unknown account is rejected
- Priority: P2
- Source: Observed
- Rationale: Nobody may enter without a valid account, and the message must not reveal whether the email or the password was wrong.

**Given** a guest is on the sign-in page and has entered the invented email "qa.guest.unknown@example.com" and the invented password "Invented-Pass-482"
**When** the guest selects "Login"
**Then** the message "Invalid email or password" is shown below the form
**And** the page is still the sign-in page (path `/auth/login`) and the header still shows "Sign in"

### REQ-AUTH-006: A guest cannot open customer pages by address
- Priority: P2
- Source: Observed
- Rationale: Account pages and invoices contain personal data and must not be available without sign-in.

**Given** a guest who has not signed in
**When** the guest opens the path `/account/invoices` directly
**Then** the sign-in page (path `/auth/login`) with the heading "Login" is shown
**And** no invoice is shown

### REQ-AUTH-007: Signing out returns the customer to guest state
- Priority: P2
- Source: Expected standard
- Rationale: On a shared computer the next person must not be able to use the customer's account.

**Given** a signed-in customer is on the home page and the header does not show "Sign in"
**When** the customer selects the sign-out option in the header menu
**Then** the header shows the link "Sign in"

### REQ-AUTH-008: A password of two characters is rejected as too short
- Priority: P2
- Source: Observed
- Rationale: The customer must notice an incomplete password before the data is sent. Two characters is the longest password that the form rejects for its length.

**Given** a guest is on the sign-in page, the email field contains "qa.guest.unknown@example.com" and the password field contains the two characters "ab"
**When** the guest selects "Login"
**Then** the message "Password length is invalid" is shown under the "Password *" field
**And** no message is shown under the "Email address *" field

### REQ-AUTH-009: Valid credentials sign the customer in
- Priority: P2
- Source: Expected standard
- Rationale: The account functions are available only if a customer with valid credentials can enter.

**Given** a signed-in customer has signed out, opened the sign-in page (path `/auth/login`) and entered the valid email and password of the same account
**When** the customer selects "Login"
**Then** the header no longer shows the link "Sign in"
**And** the form with the heading "Login" is no longer shown

### REQ-AUTH-010: The eye button reveals the typed password
- Priority: P3
- Source: Observed
- Rationale: The customer can check the password for typing mistakes. Without the button the customer can still type the password again, so the effect is a minor inconvenience.

**Given** a guest is on the sign-in page, has typed "abc" in the "Password *" field and the field shows three dots
**When** the guest selects the page's eye button to the right of the field and outside it (not the reveal icon that Microsoft Edge may show inside the field)
**Then** the field shows the text "abc" instead of the dots

### REQ-AUTH-011: Only the empty field is reported when the other one is filled in
- Priority: P2
- Source: Observed
- Rationale: The customer must see which single field is missing and must not be sent back to a field that is already filled in.

**Given** a guest is on the sign-in page, the email field contains "qa.guest.unknown@example.com" and the password field is empty
**When** the guest selects "Login"
**Then** the message "Password is required" is shown under the "Password *" field
**And** no message is shown under the "Email address *" field
