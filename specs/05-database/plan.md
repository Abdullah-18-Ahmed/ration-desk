# Plan: 05 Database

- Spec: specs/05-database/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep every rule in `lib/ration-desk.ts` and keep the contract unchanged. Add a server-only data layer that loads the four tables into the same saved-data shape the desk already accepts, lets the existing rules run in memory, and writes the result back in one transaction. A Postgres advisory lock makes writes take turns, so the duplicate-CNIC, 30-day and slip rules stay true when two devices save together. Screens talk to the server through App Router route handlers and receive masked CNICs only; no page imports the database file. Tests cover the pure row mapping, the saved slip counter, masking and the setup SQL, and need no database.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| db/schema.sql | New | Creates families, stock, distributions and slip_counters; unique CNIC; stock starts at 0; safe to run twice |
| lib/db-map.ts | New | Pure mapping between database rows and the saved-data shape; no database connection |
| lib/db.ts | New | Server-only connection, read, and all-or-nothing save; connection opened only inside functions |
| lib/desk-api.ts | New | Client-only helpers for JSON reads and writes; one clear connection message |
| app/api/home/route.ts | New | Home numbers for a date |
| app/api/families/route.ts | New | List masked families; register a family |
| app/api/stock/route.ts | New | Read stock and low items; add or correct one item |
| app/api/distribution/route.ts | New | Give a ration for today; list today's masked rations |
| app/api/report/route.ts | New | Monthly report numbers and not-served list |
| app/api/report/csv/route.ts | New | Download the monthly CSV |
| app/page.tsx | Changed | Load the Home numbers from the API instead of browser storage |
| app/families/page.tsx | Changed | Register and list through the API; masked CNICs only |
| app/stock/page.tsx | Changed | Add and correct stock through the API |
| app/distribution/page.tsx | Changed | Give ration through the API; list today's rations |
| app/report/page.tsx | Changed | Build the report and CSV from the API |
| tests/05-database.test.ts | New | Tests for the mapping, slip counter, masking and setup SQL |
| .env.example | Changed | Supabase `DATABASE_URL` name only; no value, no Neon lines |
| package.json, package-lock.json | Changed | Adds the Postgres client, only with approval |
| lib/ration-desk.ts | Unchanged | All rules and the contract stay as they are |
| AGENTS.md | Unchanged | No new contract input or output, so section 10 stays as it is |

## 3. Data

Four separate tables, one record per thing, never one big text field.

```
families
{ id: 1, cnic: "42101-1234567-1", name: "Fatima Bibi", phone: "03001234567",
  area: "Orangi", members: 10, income: 40000, status: "eligible", created_at: "..." }

stock
{ item: "flour", quantity: 40 }   -- one row for each of the five items

distributions
{ id: 1, slip: "2026-12-001", cnic: "42101-1234567-1", given_on: "2026-12-20",
  flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }

slip_counters
{ month: "2026-12", last_number: 1 }
```

- `families.id` keeps registration order, which R25 needs.
- `families.cnic` is unique, so the database also stops a duplicate (R37).
- `distributions.slip` is unique, so two rations can never share a slip.
- `slip_counters` saves the last slip number for each month (R36). The existing rule still builds the next slip from the saved rations; the counter is saved alongside for the record and is rebuilt from the rations after every save.
- The full CNIC stays on the server. API responses replace it with `maskCnic(...)` (R34).
- A failed save rolls back the whole transaction, so nothing is half-written (R35).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| rowsToDeskData(rows) | families, stock, distributions rows | data `createRationDesk` accepts | R32, R33 |
| deskDataToRows(data) | data from `desk.getData()` | rows for the four tables | R32, R36 |
| lastSlipByMonth(distributions) | distribution rows | `{ "2026-12": 3 }` | R36 |
| maskFamilyRows(families) | family rows with full CNIC | the same rows with `maskCnic(...)` | R34 |
| readDesk() | none | a `RationDesk` built from the database | R32 |
| mutateDesk(work) | a rule call that returns a `Result` | the same result; saves only when `ok` | R35, R36, R37 |

- `readDesk` and `mutateDesk` live in `lib/db.ts` and only run on the server. The database client is created inside the function, never at the top of the file, so `npm test` and `npm run build` work without `DATABASE_URL`.
- `mutateDesk` opens a transaction, takes one advisory lock, loads the desk, runs the existing rule, and saves only on success. On any database error it rolls back and returns `{ ok: false, error: "Could not save to the database. Please try again." }`.
- No new name is added to `lib/ration-desk.ts`; the hidden rule tests keep calling the same functions.

## 5. Screens
- Home: loads the three numbers from `/api/home?today=...`; shows a short loading line and one clear error if the database is not reachable.
- Families: posts the form to `/api/families`; shows one error message, the status, and a table with masked CNICs only.
- Stock: loads `/api/stock`; posts to add or correct; shows the current amounts and the low items.
- Distribution: posts the typed CNIC and today's date to `/api/distribution`; shows the slip and package, or one clear error; lists today's rations with masked CNICs.
- Report: loads `/api/report?month=...`; the download button opens `/api/report/csv?month=...`; the CSV has masked CNICs only.
- Every screen shows a loading state while the request runs and a retry-friendly message when the database pauses or fails.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R32-a maps separate rows into one desk | R32-a | tests/05-database.test.ts |
| R36-a saves the last slip number for a month | R36-a | tests/05-database.test.ts |
| R34-a screen family rows use the masked CNIC | R34-a | tests/05-database.test.ts |
| R38-a setup SQL makes the four separate tables | R38-a, R38-b | tests/05-database.test.ts |
| R37-a setup SQL keeps the CNIC unique | R37-a | tests/05-database.test.ts |

All old tests in `tests/01` to `tests/04` stay unchanged and must pass without a database (R33-a). The criteria that need a live database (R32-b to R32-d, R35-a, R35-b, R36-b, R37-a, R38-b) are checked by hand on the live link, as the card asks.

## 7. Risks
- **No database in CI:** importing a client at the top of a file breaks tests and the build. Keep the connection inside functions and never import `lib/db.ts` from a `"use client"` page.
- **Two devices at once:** two saves could break R7 or R21. The advisory lock plus the unique CNIC and slip constraints protect both.
- **Half-saved data:** a crash between stock and ration writes would be wrong. Load, rule and save run in one transaction.
- **Full CNIC leak:** the API must return masked rows only; check every response and the CSV by hand.
- **Free Supabase pause:** the first request after a quiet period is slow. Show a loading state, then a clear retry message.
- **Next.js 16.5.1:** read the guides in `node_modules/next/dist/docs/` before writing route handlers and pages.
- **New package:** the Postgres client needs your approval before `npm install`.
- **Old browser data:** it is not migrated; the database becomes the only source, as recorded in the spec.

## Change 2: shared database (R32 to R38)

### Setup
1. Create a Supabase project on the free plan in a region close to Pakistan (for example Singapore).
2. Run `db/schema.sql` in the Supabase SQL editor.
3. Put the Supabase connection string in `.env.local` as `DATABASE_URL=...` (never commit it), and add the same value to the Vercel project's environment variables.
4. Install the Postgres client after approval, and commit `package.json` and `package-lock.json`.
5. Open the live link on two devices and check the same data on both.

### Commit points
- `Change 2: specs updated` after this plan and the tasks are approved.
- `Change 2: tests (failing)` after the new tests are written and red.
- One commit per green task after that, and a final `Change 2: shared database`.

### Checks before the PR
- `npm test` passes with no database settings.
- `npm run build` passes with no database settings.
- Clearing the browser's data and opening a private window still show the saved desk.
- Two devices show the same families, stock and rations.
- The full CNIC never appears on a screen, in a response or in the CSV.
- The PR is green.
