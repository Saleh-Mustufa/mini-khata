# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [ ] Task 1 (R1, R6): Write the createKhata(savedData) skeleton and addCustomer({ name, phone, limit }) so a name, phone and whole-rupee limit above 0 are required and a duplicate phone is refused, with nothing saved on refusal. Check: T3 passes; empty name, limit 0, negative or fractional limit and duplicate phone all return { ok: false, error: "..." } with no new customer.
- [ ] Task 2 (R2, R3, R4, R6): Add addUdhaar(phone, amount, date) with amount validation, balance update and the limit cap. Check: T1, T4, T5 and T6 pass; exactly at the limit is accepted, Rs 1 over is refused and the balance stays the same.
- [ ] Task 3 (R2, R3, R5, R6): Add addPayment(phone, amount, date) with amount validation, balance update and the no-over-payment rule. Check: T2 and T7 pass; payment equal to the balance is accepted, a larger payment is refused and the balance stays the same.
- [ ] Task 4 (R3, R7): Add getBalance(phone) and getData(), and make createKhata(savedData) rebuild state from saved data. Check: T8 passes and createKhata(getData()) reproduces the same separate balances.
- [ ] Task 5 (R1 to R7, R6): Build index.html with the three forms and a list showing every customer and their balance, including a clear message area for refusals. Check: each customer appears once with the right balance; a refused action shows its message and changes nothing.
- [ ] Task 6 (R7): Build ui.js to wire the buttons, call logic.js, save to localStorage and restore on load. Check: add customers and entries, refresh the page, and confirm the same data and balances.
- [ ] Task 7 (R1 to R7): Final review — run T1 to T8, check R6 and R7 by hand, and confirm no code depends on an unresolved question from spec.md. Check: all 8 given tests pass, test-tool.js / tests.html / T1 to T8 are unchanged, and any open question has been answered by the client first.
