# Tasks: 05 Database

- Plan: specs/05-database/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

## Change 2: shared database (R32 to R38)

- [x] 1 (R32, R34, R36, R37, R38): Write the new test file with one test per mapping, slip, masking, schema and unique-CNIC criterion | Files: tests/05-database.test.ts | Done when: `npm test` shows the new tests red (the functions and SQL do not exist yet) and every old test still passes
- [x] 2 (R38): Write the setup SQL with four separate tables, a unique CNIC, stock seeded at 0 and a safe second run | Files: db/schema.sql | Done when: the R38 tests pass
- [x] 3 (R32, R34, R36): Build the pure row mapping, the last-slip helper and the masked family rows | Files: lib/db-map.ts | Done when: the R32-a, R34-a and R36-a tests pass
- [x] 4 (R32): Update the environment example to Supabase's `DATABASE_URL` name only, with no value and no Neon lines | Files: .env.example | Done when: no secret is in the file and the name matches the plan
- [x] 5 (R32, R35, R37): After approval, install the Postgres client and build the server-only read and all-or-nothing save, with the connection opened only inside functions | Files: lib/db.ts, package.json, package-lock.json | Done when: `npm run build` passes with no `DATABASE_URL` set and no page imports `lib/db.ts`
- [x] 6 (R32, R34): Add the route handlers for home, families, stock, distribution, report and CSV | Files: app/api/**/route.ts | Done when: by hand, each response has the expected numbers and only masked CNICs
- [x] 7 (R32, R34): Switch the five screens from browser storage to the API and add loading and error states | Files: app/page.tsx, app/families/page.tsx, app/stock/page.tsx, app/distribution/page.tsx, app/report/page.tsx, lib/desk-api.ts | Done when: two browser windows show the same families, stock, rations and slips, and no full CNIC appears
- [x] 8 (R35): Check a failed save with the database unreachable | Done when: one clear error is shown, no family, stock, ration or slip is half-saved, and a retry works when the database is back
- [x] 9 (R36, R37): Restart the server and check the slip counter; send the same CNIC from two windows | Done when: the next slip continues the month, a new month starts at 001, and only one family with that CNIC is saved
- [x] 10 (R32, R38): Run the live checks on the deployed link from two devices, including a cleared browser and a private window | Done when: every device shows the same saved desk and the data stays after the browser is cleared
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and the PR is green
