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
