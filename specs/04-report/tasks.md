# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22 to R26): Tidy the spec and fill plan.md and tasks.md | Files: specs/04-report/*.md | Done when: the spec status is Checked and the plan names every test
- [x] 2 (R22, R23): Write the 7 tests for families served and families by area | Files: tests/04-report.test.ts | Done when: the 7 tests run and fail because getMonthlyReport is not built
- [x] 3 (R22, R23): Build the month filter, the count of different families and the count by area | Files: lib/ration-desk.ts | Done when: task 2 tests pass
- [x] 4 (R24): Write the 4 tests for items used | Files: tests/04-report.test.ts | Done when: the 4 tests run and fail
- [x] 5 (R24): Add up the items of every ration in the month | Files: lib/ration-desk.ts | Done when: task 4 tests pass
- [x] 6 (R25): Write the 7 tests for eligible families not served | Files: tests/04-report.test.ts | Done when: the 7 tests run and fail
- [x] 7 (R25): List the eligible families with no ration in the month, in registration order | Files: lib/ration-desk.ts | Done when: task 6 tests pass
- [x] 8 (R26): Write the 4 tests for the CSV | Files: tests/04-report.test.ts | Done when: the 4 tests run and fail because monthlyReportCsv does not exist
- [x] 9 (R26): Build monthlyReportCsv with masked CNICs and quoting; list it in AGENTS.md and CLAUDE.md section 10 | Files: lib/ration-desk.ts, AGENTS.md, CLAUDE.md | Done when: task 8 tests pass
- [x] 10 (R22 to R26): Build the report screen with the month picker, the four parts and Download CSV; add a Report link on the home page | Files: app/report/page.tsx, app/page.tsx | Done when: by hand, the numbers match the rations given, an empty month shows all zeros, only masked CNICs appear, and the downloaded file opens with the right name
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

## Change 1: new look

- [x] 11 (R31): Write the test for the Report menu | Files: tests/04-report.test.ts | Done when: the test runs and fails
- [x] 12 (R31): Give the Report screen the new look | Files: app/report/page.tsx | Done when: the R31-a test passes and, by hand, the numbers and the download are as before
- [x] Last (Change 1): run `npm test` and `npm run build`, set the four spec statuses to Done | Done when: both are green

## Change 2: current details in the report

- [x] 13 (R36): Write the 4 tests | Files: tests/04-report.test.ts | Done when: the 4 tests run and fail
- [x] Last (Change 2): run `npm test` and `npm run build`, set the three spec statuses to Done | Done when: both are green
