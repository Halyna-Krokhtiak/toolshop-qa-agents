# Requirements: contact

### REQ-CONTACT-001: A complete message is accepted and confirmed
- Priority: P2
- Source: Observed
- Rationale: The customer must know that the shop received the question. A message of exactly 50 characters is the shortest one that is accepted.

**Given** a guest is on the contact page (path `/contact`) and has entered the first name "Quinn", the last name "Tester", the email "quinn.tester@example.com", the subject "Warranty" and the 50-character message "QA training message, please ignore it. Thank you!!"
**When** the guest selects "Send"
**Then** the text "Thanks for your message! We will contact you shortly." is shown instead of the form

### REQ-CONTACT-002: A message of 49 characters is rejected as too short
- Priority: P2
- Source: Observed
- Rationale: The customer must learn about the minimum length, otherwise the question is never sent.

**Given** a guest is on the contact page (path `/contact`), all other required fields are filled in and the message is "1234567890123456789012345678901234567890123456789" (49 characters)
**When** the guest selects "Send"
**Then** the text "Message must be minimal 50 characters" is shown under the "Message *" field
**And** the form is still shown

### REQ-CONTACT-003: An empty contact form is not sent
- Priority: P2
- Source: Observed
- Rationale: The shop cannot answer a message without a sender or a question, and the customer must see which fields are missing.

**Given** a guest is on the contact page (path `/contact`), no field is filled in and no subject is selected
**When** the guest selects "Send"
**Then** "First name is required" is shown under "First name", "Last name is required" under "Last name", "Email is required" under "Email address", "Subject is required" under "Subject" and "Message is required" under "Message *"
**And** the form is still shown and the text "Thanks for your message! We will contact you shortly." is not shown
