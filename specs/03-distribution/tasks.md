# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R16, R17): Write the 6 tests for registered CNICs and family status | Files: tests/03-distribution.test.ts | Done when: the 6 tests run and fail because distribute is not built
- [ ] 2 (R16, R17): Build the registered-CNIC and status checks; on success return the package | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [ ] 3 (R20, R21): Write the 7 tests for cutting stock and slip numbers | Files: tests/03-distribution.test.ts | Done when: the 7 tests run and fail because stock cutting and slips are not built
- [ ] 4 (R20, R21): Build a successful ration: cut the package from stock, record the ration, make the monthly slip, and save the list in getData | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [ ] 5 (R18): Write the 5 tests for the 30-day rule | Files: tests/03-distribution.test.ts | Done when: the tests that expect a refusal fail
- [ ] 6 (R18): Build the 30-day check from the last successful ration | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [ ] 7 (R19): Write the 7 tests for enough stock and the exact package | Files: tests/03-distribution.test.ts | Done when: the short-stock tests fail
- [ ] 8 (R19): Build the all-items-enough check before any change | Files: lib/ration-desk.ts | Done when: task 7 tests pass
- [ ] 9 (R16 to R21): Build the distribution screen with the CNIC box, today's date, one message and today's slips; save and reload the whole desk | Files: app/distribution/page.tsx | Done when: by hand, an eligible family gets a slip, each refusal shows one message, the list shows only masked CNICs, data stays after refresh, and a saved family is still there
- [ ] 10 (R16 to R21): Add a Distribution link on the home page | Files: app/page.tsx | Done when: the link opens the distribution screen and the other links still work
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
