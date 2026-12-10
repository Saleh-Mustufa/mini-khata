# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
Mini Khata is a single-page web app for a small shop owner in Karachi who tracks udhaar (credit) in a paper khata and makes mistakes. It answers "who owes me how much" clearly, refuses entries that break the shop's rules, and from V2 lets the shopkeeper check how each balance was reached.

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar
- Receive a payment
- Show every customer with their balance
- Keep the data after a page refresh
- Show all feedback in one shared message area on the page
- V2: view a customer's full khata history — dated udhaar and payments with a running balance (R8)
- V2 (UI only): pick an existing customer instead of retyping their phone on the udhaar and payment forms
- V2 (UI only): show each customer's limit and a near-limit hint in the list

## Rules
(Use the same numbers as client-brief.md.)
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8 (added in V2): A customer's full khata can be viewed at any time — every udhaar and payment with its date, amount and a running balance. Viewing changes nothing.

## Edge cases
(What can go wrong? What should the app do then?)
- R1: Missing name, or a limit that is 0, negative or not whole rupees, is refused; no customer is added.
- R1: A phone that already belongs to another customer is refused; the first customer is unchanged.
- R1 (page only): The page accepts a phone as 11 digits starting with 0 (e.g. 03001234567) or as +92 followed by 10 digits (e.g. +923001234567). Spaces and hyphens are ignored. The page converts the +92 form to the 0 form before saving, so both forms mean the same customer and the duplicate check catches either form. This format check lives in ui.js, not logic.js, because the given T1 to T8 tests use short phone strings such as "0300-1" and must not be changed.
- R2: An amount of 0, a negative amount or a fractional amount is refused; the balance does not change.
- R3, R4: Udhaar that would push the balance above the limit is refused; the balance does not change. Exactly at the limit is accepted.
- R3, R5: A payment larger than the balance is refused; the balance does not change. A payment exactly equal to the balance is accepted and leaves balance 0.
- R3, R6: Udhaar or payment for a phone with no customer is refused with "No customer found with this phone number." and nothing changes. getBalance(unknownPhone) returns 0; the page only shows balances for customers that exist, so a wrong number is caught when it is entered.
- R2 (dates): Dates are stored and displayed exactly as given (YYYY-MM-DD). logic.js does not validate dates; the page uses a date field so the format is produced correctly. R8 displays the same stored string without parsing or sorting it.
- R6: Refusals are decided before any data is written, so a failed action never makes a partial change. The page has one shared message area: it clears on each action and shows either the error or a short success confirmation. In V2 it stays visible while the page is scrolled.
- R7: Saved data passed back to createKhata(savedData) rebuilds the same customers, entries and balances. R8 history is derived from the same saved entries, so it also survives a refresh.
- R8: A customer with no entries shows an empty history, not an error.
- R8: Entries are shown in the order they were recorded, oldest first, with a running balance calculated by R3 (+ udhaar, − payment, starting from 0). No balance is stored for a history row.
- R8: Opening, reading or closing the history never adds, changes or deletes any data; it only reads what is already saved.

## Not included
(What are we NOT building?)
- Login, online payment, SMS
- Installing anything, libraries or a build step
- Changing a customer's limit, or editing or deleting customers or entries
- Any rule number beyond R8

## Change log
- Version 1: first version — R1 to R7 captured from client-brief.md.
- Version 2: phone format (+92) handled in ui.js only; unknown-phone behavior decided; dates stored as-is; one shared message area. R1 to R7 unchanged.
- Version 3 (V2): added R8, the read-only customer khata history, plus UI-only improvements — customer picker, visible limit/near-limit hint, sticky message area and mobile-friendly layout.
