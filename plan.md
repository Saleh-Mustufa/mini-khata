# plan.md: HOW we will build it

## Files
(What does each file do?)
- index.html: the page — forms for customer, udhaar and payment, plus the list of every customer with their balance. Loaded with plain script tags, no type="module" and no build step.
- logic.js: the rules only, with no DOM and no localStorage access. Exposes createKhata(savedData) and the functions below.
- ui.js: buttons, forms, rendering the customer list, error messages (R6) and saving/loading data with localStorage (R7).
- tests.js, tests.html, test-tool.js: the given test harness with T1 to T8. Do not change them. Extra tests, if approved, go at the bottom of tests.js.
- spec.md, plan.md, tasks.md: written before app code; updated first whenever a rule changes.

## Data
(What do we save, and what does it look like?)
- A single object returned by getData() and passed back into createKhata(savedData) on reload (R7).
- Shape: a list of customers; each customer has name, phone, limit and their own list of entries { type: "udhaar" | "payment", amount, date }.
- Balance is derived, never stored (R3): sum of udhaar amounts minus sum of payment amounts, so it cannot go stale.
- Phone identifies a customer (R1, R3). Uniqueness is checked before any customer is added (R6).
- The exact saved shape is internal to logic.js; the tests only require that createKhata and getData round-trip correctly.

## Functions
(Which function follows which rule?)
- createKhata(savedData): rebuilds state from saved data (R7) and returns the API below.
- addCustomer({ name, phone, limit }): R1 (name and phone present, limit a whole number above 0, phone unique) and R6.
- addUdhaar(phone, amount, date): R2 (whole amount above 0), R3 (adds to the customer's balance), R4 (balance must not exceed limit), R6.
- addPayment(phone, amount, date): R2 (whole amount above 0), R3 (subtracts from the customer's balance), R5 (payment must not exceed balance), R6.
- getBalance(phone): R3 — returns a number for that customer's balance.
- getData(): R7 — returns the data to save.
- All three "add" functions validate fully before changing state, and return { ok: true } or { ok: false, error: "clear message" } (R6).

## How we will test
- Open tests.html in a browser and run the given tests T1 to T8; all must pass.
- Coverage: T1, T2, T8 -> R3; T3 -> R1; T4 -> R2; T5, T6 -> R4; T7 -> R5; T6 also covers R6.
- Check R6 by hand: a refused action shows a clear message and leaves the data and the page unchanged.
- Check R7 by hand: add data, refresh the page, confirm the same customers and balances.
- Add further tests only after the client resolves the open questions in spec.md. T1 to T8 are never edited.
