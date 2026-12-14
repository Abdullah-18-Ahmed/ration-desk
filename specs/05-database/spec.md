# Spec: Shared database

- Feature: 05 Database
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Today every browser keeps its own copy, so a second device sees an empty desk, and clearing the browser's data erases the families, stock and rations. This feature keeps the desk in one shared database, so every device sees the same families, stock, rations and slip numbers, and the data survives a browser reset.

## 2. User stories
- As a volunteer, I want a family I register on one device to appear on another device, so that the desk works from more than one screen.
- As a volunteer, I want stock and rations saved on the shared desk, so that two volunteers do not give the same family or the same stock twice.
- As the lead, I want the data to stay after the browser's data is cleared or a new browser is used, so that the desk's record is not lost.
- As a supervisor, I want to open the live link on any device and see the same numbers, so that I can check the desk from where I am.
- As the lead, I want every old rule to keep working exactly as before, so that saving data does not change who is eligible or what a family gets.

## 3. Rules
- R32: Families, stock, rations and the last slip number are kept in one shared database, as separate records (one record per family, one per item, one per ration), not as one big text field. Every device that opens the app reads and writes that same database.
- R33: The database only stores and returns data. Every rule from R1 to R31 still decides what is accepted: the same checks, status, 30-day limit, package sizes, low-stock warning, masked CNIC, report numbers and slip format. No rule moves into the database.
- R34: The full CNIC is stored so the desk can stop duplicates, but the browser never receives it. Screens, messages and the CSV show only the masked CNIC (R9, R17, R26).
- R35: A save is all or nothing. If the database cannot be reached or a save fails, the action is refused with one clear message, and nothing is half-saved: no family, no stock change, no ration, no slip number. A retry starts clean.
- R36: Slip numbers keep counting in the shared database. The last number for the current month is saved, so after a restart the next ration continues from it, and a new month starts at 001. A refused ration does not use a number (R21).
- R37: The same CNIC can never be saved twice, even when two devices try at the same moment. One family is saved and the other attempt is refused as a duplicate (R7).
- R38: The database tables are made by SQL that is kept in the repository. A fresh setup starts with stock 0 for the five items, no families and no rations. Running the setup again does not erase saved data.

## 4. Acceptance criteria
- R32-a: Given the desk is empty, when a family (Fatima Bibi, `42101-1234567-1`, eligible) is registered on device A, then opening the Families screen on device B shows Fatima Bibi with the same status and the masked CNIC `42101-*******-1`.
- R32-b: Given stock is 0, when 40 kg of flour is added on device A, then device B shows flour 40 kg.
- R32-c: Given an eligible family and enough stock, when ration is given on device A on `2026-12-14`, then device B shows the reduced stock, the same Home count for that date and the same slip in the `2026-12` report.
- R32-d: Given families, stock and rations are saved, when the browser's data is cleared or a private window is opened, then the same families, stock, rations and slip numbers still load.
- R33-a: Given no database is available, when the rule tests for R1 to R31 run, then they all pass without a database.
- R34-a: Given a saved family with CNIC `42101-1234567-1`, when the Families screen and the monthly CSV are checked, then only `42101-*******-1` appears and the full CNIC does not.
- R35-a: Given the database cannot be reached, when a volunteer registers a family, then one clear error is shown, the number of saved families does not change, and no family is saved.
- R35-b: Given the database fails while a ration is being saved, when the screen reloads, then the stock is unchanged, no slip number is used and no ration appears.
- R36-a: Given the last slip of December 2026 is `2026-12-003`, when the app restarts and an eligible family gets ration on `2026-12-20`, then the slip is `2026-12-004`.
- R36-b: Given the last slip of December 2026 is `2026-12-003`, when the first ration of January 2027 is given, then the slip is `2027-01-001`.
- R37-a: Given no family has CNIC `42101-1234567-1`, when two devices register that CNIC at nearly the same moment, then one is accepted, the other is refused as a duplicate, and exactly one family is saved.
- R38-a: Given the setup SQL is run on an empty database, when the app opens, then the five items show 0 stock, 0 families are registered and 0 rations are recorded.
- R38-b: Given families, stock and rations are already saved, when the setup SQL is run again, then the saved families, stock and rations stay.

## 5. Edge cases
- The free database may pause after a few quiet minutes; the first request after that is slower. The screen shows a loading state, then the data or one clear error, and the volunteer can retry.
- Two volunteers may save at the same time. The database decides the duplicate CNIC (R37) and the next slip (R36); no two rations get the same slip.
- A failed save must not leave stock reduced without a ration, or a slip number used without a ration.
- Clearing browser data, a private window, another browser and another device all show the same shared desk.
- The online test runner has no database settings. The tests and the build must not connect to the database when they start; the app connects only when a request needs data.
- A desk with no saved data shows stock 0 for all five items, so all five are low (R11, R14).
- Two rations on the same day get consecutive slips, and the monthly report still groups them by the ration date.
- A report for an older month is built from the saved rations, even after a restart.
- Old data already saved in a browser is not merged into the database; from this change on, the shared database is the only source.

## 6. Not included
- Login, user accounts, roles or per-volunteer permissions.
- Live push updates; a device sees new data when it opens or refreshes a screen.
- Moving old browser data into the database.
- Editing or deleting families, stock history or a ration after it is saved.
- Offline mode, local caching or a queue of changes for later.
- Backups or exports beyond the monthly CSV.
- Any change to rules R1 to R31.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Where is the shared database? | Supabase (Postgres). The card's Neon setup is replaced by Supabase, chosen by the client. |
| Do two devices need live updates, or is a refresh enough? | A refresh or opening a screen is enough. Chosen by the developer. |
| What happens to data already saved in a browser? | It is not moved automatically; the shared database becomes the only source after this change. Chosen by the developer. |
| Does this change any old rule? | No. R1 to R31 stay the same and are tested without a database. |
| Is login needed for the database? | No. Login is not part of this change. |
| What if the free database pauses? | The first request is slower; the screen waits, then shows the data or one clear error and allows a retry. |

## 8. Change log
- v1 (2026-12-14): first version, Change 2, shared database (Supabase replaces the card's Neon setup).
