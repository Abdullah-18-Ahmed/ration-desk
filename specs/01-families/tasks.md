# Tasks: 01 Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Keep a red test file uncommitted until the code task that makes it pass is green, then commit both (AGENTS.md §7).

- [ ] 1 (R1): Create branch `01-families`, the test file with its valid-family helper, and the 4 R1 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 4 failing R1 tests and `tests/setup.test.ts` still passes
- [ ] 2 (R2): Write the 9 R2 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 9 failing R2 tests
- [ ] 3 (R3): Write the 5 R3 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 5 failing R3 tests
- [ ] 4 (R4): Write the 5 R4 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 5 failing R4 tests
- [ ] 5 (R5): Write the 5 R5 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 5 failing R5 tests
- [ ] 6 (R6): Write the 4 R6 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 4 failing R6 tests
- [ ] 7 (R7): Write the R7 test | Files: tests/01-families.test.ts | Done when: `npm test` shows the R7 test failing
- [ ] 8 (R8): Write the R8-a to R8-f tests (6) | Files: tests/01-families.test.ts | Done when: `npm test` shows 6 failing R8 tests
- [ ] 9 (R8): Write the R8-g to R8-k tests (5) | Files: tests/01-families.test.ts | Done when: `npm test` shows 5 failing R8 tests
- [ ] 10 (R9): Write the 2 R9 tests | Files: tests/01-families.test.ts | Done when: `npm test` shows 2 failing R9 tests
- [ ] 11 (R10): Write the 5 R10 tests, including the two order checks (R10-c, R10-e) | Files: tests/01-families.test.ts | Done when: `npm test` shows 5 failing R10 tests
- [ ] 12 (R1, R8): Build the desk skeleton, text trimming, head-name check, status with `Math.floor(income / members)`, save, `getData` and `getFamily` | Files: lib/ration-desk.ts | Done when: the R1 and R8 tests pass
- [ ] 13 (R2): Add the CNIC check after the name check | Files: lib/ration-desk.ts | Done when: the R2 tests pass
- [ ] 14 (R3): Add the phone check after the CNIC check | Files: lib/ration-desk.ts | Done when: the R3 tests pass
- [ ] 15 (R4, R5, R6): Add the area, members and income checks in that order | Files: lib/ration-desk.ts | Done when: the R4, R5 and R6 tests pass
- [ ] 16 (R7, R10): Add the duplicate-CNIC check last and make a refused save leave the data unchanged | Files: lib/ration-desk.ts | Done when: the R7 and R10 tests pass
- [ ] 17 (R9): Build `maskCnic` for saved families | Files: lib/ration-desk.ts | Done when: the R9 tests pass and all 51 tests in `tests/01-families.test.ts` are green
- [ ] 18 (R9, R10): Build the `/families` screen with the form, one error message, status, masked list, localStorage save/reload, and a home-page link | Files: app/families/page.tsx, app/page.tsx | Done when: by hand, a refused save shows one message and adds nothing, a valid save shows the status, the list shows only masked CNICs, data survives a refresh, and `npm run build` passes
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
