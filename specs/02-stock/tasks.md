# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11, R12): Write the 8 tests for stock items and adding stock | Files: tests/02-stock.test.ts | Done when: the 8 tests run and fail because stock is not built
- [x] 2 (R11, R12): Build stock starting at 0, addStock and getStock, and save stock in getData | Files: lib/ration-desk.ts | Done when: task 1 tests pass and the other tests still pass
- [x] 3 (R13): Write the 6 tests for the two packages | Files: tests/02-stock.test.ts | Done when: the 6 tests run and fail because packageFor is missing
- [x] 4 (R13): Build packageFor and add its name to the function list in AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: task 3 tests pass
- [x] 5 (R14): Write the 9 tests for the low-stock warning | Files: tests/02-stock.test.ts | Done when: the 9 tests run and fail because getLowStockItems is not built
- [x] 6 (R14): Build the five low limits and getLowStockItems | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [x] 7 (R15, R16): Write the 10 tests for never below 0 and for correcting a total | Files: tests/02-stock.test.ts | Done when: the 10 tests run and the 8 tests that need correction fail
- [x] 8 (R15, R16): Build correctStock (a whole total from 0 up, bad input refused) and keep every amount at 0 or above; add its name to the function list in AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: task 7 tests pass
- [x] 9 (R11, R12, R14, R16): Build the stock screen with the add form, the table and units, the correction box and one low warning; save and reload the whole desk | Files: app/stock/page.tsx | Done when: by hand, adding and correcting work, every low item is named, data stays after refresh, and a saved family is still there
- [x] 10 (R13): Show the Small and Large packages on the stock screen | Files: app/stock/page.tsx | Done when: both packages show the exact five amounts and `npm run build` passes
- [x] 11 (R11 to R16): Add a Stock link on the home page | Files: app/page.tsx | Done when: the link opens the stock screen and the Families link still works
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

## Change 1: new look

- [x] 12 (R29): Write the 3 tests for low items on Home | Files: tests/02-stock.test.ts | Done when: the 3 tests run and fail
- [x] 13 (R27): Give the Stock screen the new look | Files: app/stock/page.tsx | Done when: the R27-b test passes and, by hand, adding and correcting still work
