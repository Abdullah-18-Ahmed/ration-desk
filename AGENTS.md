# AGENTS.md: rules for AI in this project

## 1. About the project
- A simple web app for a welfare desk in Karachi.
- Volunteers register families, hand out ration and check stock. A supervisor checks difficult cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` holds pages and screens only. `lib/` holds the rules; `lib/ration-desk.ts` is the contract.
- `tests/` holds one test file per feature, like `tests/01-families.test.ts`.
- `specs/` holds one folder per feature with `spec.md`, `plan.md` and `tasks.md`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read the feature's `spec.md`, `plan.md` and `tasks.md` before writing code.
- Do one task at a time. When it passes, stop and show what changed.
- If the spec is unclear or a rule is missing, stop and ask; do not guess.
- Never start the next feature until the current one passes `npm test` and `npm run build`.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep all rules in `lib/ration-desk.ts`; no React, storage or database code there.
- Keep every name, input and output in `lib/ration-desk.ts`; build the insides only.
- Pages call `lib/`; do not put business rules in `app/`.
- Small functions with clear names. No new libraries without asking.
- Every function returns a result and never shows anything on the screen.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Every acceptance criterion has a test named with its ID, like `R2 rejects a short CNIC`.
- Write the test before the code. Watch it fail, then make it pass.
- Never delete, skip or weaken a test to make it pass. Fix the code instead.
- Run `npm test`, and keep `tests/setup.test.ts` unchanged.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Never commit to `main`. Use one branch per feature, like `01-families`.
- Commit after each finished task, like `01-families: validate CNIC`.
- Commit only when the tests pass. Never force-push or rewrite history.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use only made-up names, CNICs and phone numbers. Never use real people's details.
- Never show, log or export a full CNIC; keep it masked.
- Never commit secrets: `.env`, `.env.local`, API keys or passwords. Use `.env.example` for names only.
- Ask before installing a package, deleting a file, or changing `.github/workflows/tests.yml`.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- `npm test` and `npm run build` both pass.
- The task is ticked in `tasks.md`, and every new rule has a test.
- `spec.md`, `plan.md` and `tasks.md` match the code, and the diff has no real data or secrets.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- `packageFor(members)`: returns the five amounts for Small (1 to 4 members) or Large (5 to 20).
- `correctStock(item, quantity)`: sets one item's total to a whole number from 0 up.
- `monthlyReportCsv(desk, month)`: returns the file name and CSV text of the monthly report, with masked CNICs.
- `homeSummary(desk, today)`: returns families registered, low stock items and rations given on that date.
- `reviewFamily(cnic, decision)`: a supervisor approves or rejects a family in review.
- `editFamily(cnic, changes)`: changes a family's name, phone, area, members or income, never the CNIC.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
