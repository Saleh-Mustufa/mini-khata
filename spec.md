# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
Mini Khata is a single-page web app for a small shop owner in Karachi who tracks udhaar (credit) in a paper khata and makes mistakes. It answers "who owes me how much" clearly, and refuses entries that break the shop's rules.

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar
- Receive a payment
- Show every customer with their balance
- Keep the data after a page refresh

## Rules
(Use the same numbers as client-brief.md.)
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.

## Edge cases
(What can go wrong? What should the app do then?)
- R1: Missing name, or a limit that is 0, negative or not whole rupees, is refused; no customer is added.
- R1: A phone that already belongs to another customer is refused; the first customer is unchanged.
- R2: An amount of 0, a negative amount or a fractional amount is refused; the balance does not change.
- R3, R4: Udhaar that would push the balance above the limit is refused; the balance does not change. Exactly at the limit is accepted.
- R3, R5: A payment larger than the balance is refused; the balance does not change. A payment exactly equal to the balance is accepted and leaves balance 0.
- R6: Refusals are decided before any data is written, so a failed action never makes a partial change.
- R6: Each refusal returns a clear, human-readable error message that the page displays.
- R7: Saved data passed back to createKhata(savedData) rebuilds the same customers and balances.
- R3: Udhaar or payment for a phone with no customer is refused with a clear message — the exact behavior is not spelled out in R1-R7, so confirm with the client before coding it.
- R1, R3: How phone numbers are compared (format, spaces, hyphens) is not defined in R1-R7. Ask the client; do not guess. What getBalance returns for an unknown phone is also unspecified.
- R2: Whether a date must be a real, non-future YYYY-MM-DD date is not defined in R1-R7. Ask the client; do not guess.

## Not included
(What are we NOT building?)
- Login, online payment, SMS
- Installing anything, libraries or a build step
- Editing or deleting customers or entries (not in the brief)
- Any new rule number: R1 to R7 are the complete rule set

## Change log
- Version 1: first version — R1 to R7 captured from client-brief.md; open questions listed under Edge cases rather than guessed.
