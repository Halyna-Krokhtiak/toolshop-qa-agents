# Test cases: contact

### TC-CONTACT-001: A message of exactly 50 characters is accepted and confirmed
- Requirement: REQ-CONTACT-001
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: First name "Quinn", last name "Tester", email "quinn.tester@example.com", subject "Warranty", message "QA training message, please ignore it. Thank you!!" (50 characters, the shortest accepted length). No file is attached. This case sends one message per attempt.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/contact` | The contact form is shown with the field "Message *" and the button "Send" |
| 2 | Enter the first name "Quinn", the last name "Tester" and the email "quinn.tester@example.com", and choose the subject "Warranty" | The fields show the entered values and the subject is "Warranty" |
| 3 | Enter "QA training message, please ignore it. Thank you!!" in the field "Message *", without a space or a line break before or after it | The field shows exactly this text |
| 4 | Select "Send" once | The text "Thanks for your message! We will contact you shortly." is shown instead of the form |

### TC-CONTACT-002: A message of 49 characters is rejected as too short
- Requirement: REQ-CONTACT-002
- Priority: P2
- Type: Boundary
- Technique: Boundary value
- Role: Guest
- Preconditions: A new browser session is open. The cart is empty. Nobody is signed in.
- Test data: First name "Quinn", last name "Tester", email "quinn.tester@example.com", subject "Warranty", message "1234567890123456789012345678901234567890123456789" (49 characters, the longest rejected length). No file is attached.

| # | Action | Expected result |
|---|--------|-----------------|
| 1 | Open `<base URL>/contact` | The contact form is shown with the field "Message *" and the button "Send" |
| 2 | Enter the first name "Quinn", the last name "Tester" and the email "quinn.tester@example.com", and choose the subject "Warranty" | The fields show the entered values and the subject is "Warranty" |
| 3 | Enter "1234567890123456789012345678901234567890123456789" in the field "Message *", without a space or a line break before or after it | The field shows exactly this text |
| 4 | Select "Send" once | The text "Message must be minimal 50 characters" is shown under the "Message *" field and the form is still shown |
