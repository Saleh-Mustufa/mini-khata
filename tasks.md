# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

V1 tasks 1-7 were completed and committed as "Version 1"; the checklist below is the V2 work.

- [ ] Task 1 (R3, R8): Add getHistory(phone) to logic.js. Return { type, amount, date, balance } for each entry in recorded order with the running balance derived by R3, and [] for an unknown phone or no entries. Do not change any data. Check: after udhaar 1500 and payment 500 the running balances are 1500 then 1000; an unknown phone gives []; T1 to T8 still pass.
- [ ] Task 2 (R8, R6): Add the hidden history panel to index.html and make each customer row open it. Keep one shared message area and make it sticky. Check: clicking a row shows that customer's dated entries with running balances, clicking again or closing hides the panel, saved data is unchanged, and the message stays visible while scrolled.
- [ ] Task 3 (R1, R6, UI only): Add a datalist of existing customers to the udhaar and payment phone fields and fill the normalized phone when one is picked. Check: picking a customer fills a valid 11-digit phone, a typed valid phone still works, and a bad format is still refused with a message in the shared area.
- [ ] Task 4 (R3, R8, UI only): Show each customer's limit and a near-limit hint in the list, and format rupees with thousands separators in the list and the history. Check: "Rs 1,500" is displayed, the limit is visible for every customer, and the hint appears when the balance approaches the limit (display threshold only, not a rule).
- [ ] Task 5 (R1 to R7, R8, R6, R7, UI only): Make the page responsive and polished — stacked labels, full-width fields on narrow screens, 44px tap targets, focus outlines, distinct primary buttons, and a friendly empty-history message. Check: the page is usable on a phone, an empty history shows a message instead of a blank panel, and data and history survive a refresh.
- [ ] Task 6 (R1 to R8): Final review — run T1 to T8 and check R1 phone handling, R3 unknown phone, R6 messages, R7 persistence and R8 history by hand. Check: all 8 given tests pass, test-tool.js / tests.html / T1 to T8 are unchanged, and no new automated test was added without approval.
