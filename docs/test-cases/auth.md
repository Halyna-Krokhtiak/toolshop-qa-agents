# Test cases: auth

### TC-AUTH-001: The header link "Sign in" opens the complete sign-in form
- Requirement: REQ-AUTH-001
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: None

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page is shown and the header contains "Sign in" |
| 2 | Select "Sign in" in the header | The page with the path `/auth/login` opens and shows the heading "Login" |
| 3 | Look at the form under the heading | The form shows the fields "Email address *" and "Password *", the button "Login" and the links "Register your account" and "Forgot your Password?" |

### TC-AUTH-002: Both empty fields are reported under their own field
- Requirement: REQ-AUTH-002
- Priority: P2
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Email address empty, password empty

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the fields "Email address *" and "Password *" are empty |
| 2 | Leave both fields empty and select "Login" | The message "Email is required" is shown under the "Email address *" field and the message "Password is required" is shown under the "Password *" field |

### TC-AUTH-003: A malformed email is reported and a three-character password is not
- Requirement: REQ-AUTH-003
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Email address "qa.guest.example.com" (no @ sign), password "abc" (three characters, the shortest length that is not reported)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the fields "Email address *" and "Password *" are empty |
| 2 | Type "qa.guest.example.com" in the "Email address *" field | The field shows "qa.guest.example.com" |
| 3 | Type "abc" in the "Password *" field | The field contains three characters |
| 4 | Select "Login" | The message "Email format is invalid" is shown under the "Email address *" field and no message is shown under the "Password *" field |

### TC-AUTH-004: The typed password is shown as dots
- Requirement: REQ-AUTH-004
- Priority: P2
- Type: Positive
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in. Neither the page's eye button (to the right of the "Password *" field, outside it) nor the reveal icon that Microsoft Edge may show inside the field has been selected.
- Test data: Password "Invented-Pass-482" (17 characters: letters, hyphens and digits)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the "Password *" field is empty |
| 2 | Type "Invented-Pass-482" in the "Password *" field and look at the field. Before this check select neither the page's eye button (to the right of the field, outside it) nor the reveal icon that Microsoft Edge may show inside the field | The field shows 17 dots, one for each character, and no letter, hyphen or digit of the password can be read |

### TC-AUTH-005: Sign-in with an unknown account is rejected
- Requirement: REQ-AUTH-005
- Priority: P2
- Type: Negative
- Technique: Equivalence partitioning
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Email address "qa.guest.unknown@example.com", password "Invented-Pass-482" (both invented). Select "Login" only once per attempt.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown, the fields "Email address *" and "Password *" are empty and the header shows "Sign in" |
| 2 | Type "qa.guest.unknown@example.com" in the "Email address *" field | The field shows "qa.guest.unknown@example.com" |
| 3 | Type "Invented-Pass-482" in the "Password *" field | The field contains 17 characters |
| 4 | Select "Login" once | The message "Invalid email or password" is shown below the form |
| 5 | Look at the address and the header | The path is still `/auth/login` and the header still shows "Sign in" |

### TC-AUTH-006: A guest who opens the invoices address gets the sign-in page
- Requirement: REQ-AUTH-006
- Priority: P2
- Type: Negative
- Technique: Error guessing
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Path `/account/invoices`

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page is shown and the header contains "Sign in" |
| 2 | Open `<base URL>/account/invoices` by typing it in the address bar | The page with the path `/auth/login` and the heading "Login" is shown |
| 3 | Look at the whole page | No invoice is shown |

### TC-AUTH-007: Signing out returns the customer to guest state and closes the invoices
- Requirement: REQ-AUTH-007, REQ-AUTH-006
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Customer
- Preconditions: A new browser session is open. An existing customer account is available. The customer has opened `<base URL>/auth/login` and signed in with that account.
- Test data: The email and password of the existing customer account. Do not create an account for this case.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/` | The home page is shown and the header does not show "Sign in" |
| 2 | Open the header menu and select the sign-out option | The header shows the link "Sign in" |
| 3 | Open `<base URL>/account/invoices` by typing it in the address bar | The page with the path `/auth/login` and the heading "Login" is shown, and no invoice is shown |

### TC-AUTH-008: A two-character password is rejected as too short
- Requirement: REQ-AUTH-008
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Email address "qa.guest.unknown@example.com", password "ab" (two characters, the longest password rejected for its length)

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the fields "Email address *" and "Password *" are empty |
| 2 | Type "qa.guest.unknown@example.com" in the "Email address *" field | The field shows "qa.guest.unknown@example.com" |
| 3 | Type "ab" in the "Password *" field | The field contains two characters |
| 4 | Select "Login" | The message "Password length is invalid" is shown under the "Password *" field and no message is shown under the "Email address *" field |

### TC-AUTH-009: Valid credentials sign the customer in again after sign-out
- Requirement: REQ-AUTH-009
- Priority: P2
- Type: Positive
- Technique: State transition
- Role: Customer
- Preconditions: A new browser session is open. An existing customer account is available. The customer has opened `<base URL>/auth/login`, signed in with that account and then selected the sign-out option in the header menu.
- Test data: The valid email and password of the same existing customer account. Do not create an account for this case.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the header shows the link "Sign in" |
| 2 | Type the email of the account in the "Email address *" field and its password in the "Password *" field | Both fields are filled |
| 3 | Select "Login" | The header no longer shows the link "Sign in" and the form with the heading "Login" is no longer shown |

### TC-AUTH-010: The eye button reveals the typed password
- Requirement: REQ-AUTH-010
- Priority: P3
- Type: Positive
- Technique: State transition
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in. "The eye button" is the page's button to the right of the password field and outside it, not the icon that Microsoft Edge shows inside the field.
- Test data: Password "abc"

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the "Password *" field is empty |
| 2 | Type "abc" in the "Password *" field | The field shows three dots |
| 3 | Select the eye button (the page's button to the right of the "Password *" field and outside it, not the icon that Microsoft Edge shows inside the field) | The field shows the text "abc" instead of the dots |

### TC-AUTH-011: Only the empty password is reported when the email is filled in
- Requirement: REQ-AUTH-011
- Priority: P2
- Type: Negative
- Technique: Decision table
- Role: Guest
- Preconditions: A new browser session is open. Nobody is signed in.
- Test data: Email address "qa.guest.unknown@example.com", password empty

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/auth/login` | The heading "Login" is shown and the fields "Email address *" and "Password *" are empty |
| 2 | Type "qa.guest.unknown@example.com" in the "Email address *" field | The field shows "qa.guest.unknown@example.com" |
| 3 | Leave the "Password *" field empty and select "Login" | The message "Password is required" is shown under the "Password *" field and no message is shown under the "Email address *" field |
