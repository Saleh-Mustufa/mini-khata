# plan.md: HOW we will build it

## Files
(What does each file do?)
- index.html: the page — forms for customer, udhaar and payment, the list of every customer with their balance and limit, one shared sticky message area, and a hidden panel that shows one customer's khata history when their row is clicked. Date inputs use type="date"; udhaar and payment phone fields use a datalist of existing customers. Loaded with plain script tags, no type="module" and no build step. V2 CSS: responsive stacked labels, full-width fields on narrow screens, at least 44px tap targets, visible focus outlines, distinct primary buttons.
- logic.js: the rules only (R1 to R7, plus R8 in V2), with no DOM and no localStorage access. No phone-format check and no date validation here, so the given T1 to T8 tests keep passing. Exposes createKhata(savedData) and the functions below. R8 adds a read-only getHistory(phone); nothing else changes.
- ui.js: buttons, forms, phone validation and normalization (11 digits starting with 0, or +92 plus 10 digits; spaces and hyphens ignored; +92 converted to 0), rendering the customer list and the history panel, the shared message area (R6) and saving/loading data with localStorage (R7).
- tests.js, tests.html, test-tool.js: the given test harness with T1 to T8. Do not change them. Extra tests, if approved, go at the bottom of tests.js.
- spec.md, plan.md, tasks.md: written before app code; updated first whenever a rule changes.

## Data
(What do we save, and what does it look like?)
- A single object returned by getData() and passed back into createKhata(savedData) on reload (R7).
- Shape: a list of customers; each customer has name, phone, limit and their own list of entries { type: "udhaar" | "payment", amount, date }.
- Balance is derived, never stored (R3): sum of udhaar amounts minus sum of payment amounts, so it cannot go stale.
- Phone identifies a customer (R1, R3). logic.js compares the exact string it is given; the page normalizes the phone before saving or looking up, so 03001234567 and +923001234567 reach it as the same value.
- Dates are plain YYYY-MM-DD strings, stored and displayed as given; no date logic in logic.js.
- R8 adds no stored fields: the history is derived from the entries already saved. A running balance is computed, never written back.
- The exact saved shape is internal to logic.js; the tests only require that createKhata and getData round-trip correctly.

## Functions
(Which function follows which rule?)
- createKhata(savedData): rebuilds state from saved data (R7) and returns the API below.
- addCustomer({ name, phone, limit }): R1 (name and phone present, limit a whole number above 0, phone unique) and R6. Phone format is checked by ui.js, not here.
- addUdhaar(phone, amount, date): R2 (whole amount above 0), R3 (adds to the customer's balance), R4 (balance must not exceed limit), R6. An unknown phone is refused with "No customer found with this phone number." and changes nothing.
- addPayment(phone, amount, date): R2 (whole amount above 0), R3 (subtracts from the customer's balance), R5 (payment must not exceed balance), R6. An unknown phone is refused the same way.
- getBalance(phone): R3 — returns a number; returns 0 when no customer has that phone.
- getData(): R7 — returns the data to save.
- getHistory(phone) (V2, R3 + R8): returns an array of { type, amount, date, balance } for that customer, in the order entries were added, oldest first. balance starts at 0 and is updated by R3 (+ udhaar, − payment). Returns [] for an unknown phone and for a customer with no entries. It reads only — no state changes and no message needed.
- normalizePhone (ui.js only, not part of the logic.js API): ignores spaces and hyphens and converts the +92 form to the 0 form; used by the page before every add or lookup.
- formatRupees (ui.js only): displays amounts as "Rs 1,500" with thousands separators; display only, never used as stored data.
- All three "add" functions validate fully before changing state, and return { ok: true } or { ok: false, error: "clear message" } (R6).

## How we will test
- Open tests.html in a browser and run the given tests T1 to T8; all must pass, including after the V2 additions.
- Coverage: T1, T2, T8 -> R3; T3 -> R1; T4 -> R2; T5, T6 -> R4; T7 -> R5; T6 also covers R6.
- Check R6 by hand: a refused action leaves data unchanged and its message appears in the single shared area, which clears on the next action; a success also shows there, and the area stays visible while scrolling.
- Check R1 phone handling by hand: 03001234567 and +923001234567 are the same customer; a duplicate in either form is refused; a bad format is refused by the page; the picker on the udhaar and payment forms fills a valid phone.
- Check R3 by hand: an unknown phone is refused for udhaar and payment, and getBalance returns 0 for it.
- Check R8 by hand: clicking a customer shows every entry with its date, amount and correct running balance; closing the view changes nothing; an empty history shows a friendly message; getHistory for an unknown phone is [].
- Check R7 by hand: add data, refresh the page, confirm the same customers, phones, dates, balances and history.
- Extra tests, if approved, go at the bottom of tests.js. T1 to T8 are never edited.
