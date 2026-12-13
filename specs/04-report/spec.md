# Spec: Monthly report

- Feature: 04 Report
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month the desk cannot say how many families it helped, where they came from, or what stock was used. This feature gives one monthly report with those numbers, the families who missed out, and a CSV file the lead can keep.

## 2. User stories
- As a volunteer, I want to see how many families got ration this month, so that I know the desk's work.
- As the lead, I want a count for each area, so that I can see where help went.
- As the lead, I want to see how much of each item was used, so that I can plan next month's stock.
- As a supervisor, I want to know which eligible families did not get ration, so that I can follow up.
- As the lead, I want to download the report as a CSV file, so that I have a record to keep and share.

## 3. Rules
- R22: For a chosen calendar month, show how many families got ration in that month. Only successful rations count. A family counts once even if it gets more than one ration in the month (for example on the 1st and again on the 31st).
- R23: Show how many families got ration in each area for that month. List every area, even when the count is 0. A family counts in its own registered area. The area counts add up to the R22 total.
- R24: Show how much of each item was used in that month, in kg or litres. Only the packages of successful rations count. Adding or correcting stock is not "used". Show all five items, even when 0.
- R25: List the eligible families that did not get ration in that month. Only families whose status is eligible are listed; review and not-eligible families are never listed. A family that got ration at least once in the month is not listed. Show the family name and the masked CNIC, in the order the families were registered.
- R26: Let the user download the whole report as a CSV file named `report-YYYY-MM.csv` (for example `report-2026-12.csv`). The CSV shows the same numbers as the screen, lists every area and every item even when 0, and never shows a full CNIC. It has three columns, Part, Label and Value, with a header row, then: one row for the month, one row for families served, one row for each of the five areas, one row for each of the five items (with its unit), and one row for each not-served family (name and masked CNIC). A value that contains a comma or quotes is put in quotes so the file stays valid.

- R31 (Change 1): The Report screen has the same menu as the other screens (R27), with Report marked. The numbers, the not-served list and the download do not change (R22 to R26).
- R36 (Change 2): The report uses each family's current details: its current area (R23) and current status (R25). The items used (R24) stay as they were given.

## 4. Acceptance criteria
> The examples use made-up families, registered in this order:
> - Fatima Bibi, `42101-1234567-1`: Orangi, 10 members, Rs 40,000 (Rs 4,000 each), eligible, Large
> - Sana Khan, `42101-4567890-4`: Korangi, 4 members, Rs 32,000 (Rs 8,000 each), eligible, Small
> - Imran Ali, `42101-5678901-5`: Lyari, 5 members, Rs 40,000 (Rs 8,000 each), eligible, Large
> - Aisha Noor, `42101-6789012-6`: Malir, 10 members, Rs 80,000 (Rs 8,000 each), eligible, Large
> - Rosa Masih, `42101-7890123-7`: Malir, 10 members, Rs 79,990 (Rs 7,999 each), eligible, Large
> - Amna Shah, `42101-2345678-2`: Orangi, 10 members, Rs 80,010 (Rs 8,001 each), review
> - Bilal Ahmed, `42101-3456789-3`: Naya Nazimabad, 10 members, Rs 120,010 (Rs 12,001 each), not eligible

### R22 how many families got ration
- R22-a: Given Fatima got ration on `2026-12-05` and Sana on `2026-12-20`, when the report for `2026-12` is built, then families served is 2.
- R22-b (at both month edges): Given Fatima got ration on `2026-12-01` and Sana on `2026-12-31`, when the report for `2026-12` is built, then families served is 2.
- R22-c (just below and just above the month): Given Imran got ration on `2026-11-30` and Aisha on `2027-01-01`, when the report for `2026-12` is built, then families served is 0.
- R22-d (a family counts once): Given Fatima got ration on `2026-12-01` and again on `2026-12-31`, when the report for `2026-12` is built, then families served is 1, not 2.

### R23 families by area
- R23-a: Given Fatima (Orangi) got ration on `2026-12-05` and Sana (Korangi) on `2026-12-20`, when the report for `2026-12` is built, then by area is Naya Nazimabad 0, Orangi 1, Korangi 1, Lyari 0, Malir 0.
- R23-b (a family counts once in its area): Given Fatima (Orangi) got ration on `2026-12-01` and again on `2026-12-31`, when the report for `2026-12` is built, then Orangi is 1 and the other four areas are 0.
- R23-c (all areas at 0): Given neither Fatima nor Sana got ration in `2026-12` (Imran's only ration was `2026-11-30`), when the report for `2026-12` is built, then all five areas are 0.

### R24 how much of each item was used
- R24-a: Given Fatima (Large, 20/10/4/4/4) got ration on `2026-12-05` and Sana (Small, 10/5/2/2/2) on `2026-12-20`, when the report for `2026-12` is built, then items used is flour 30, rice 15, sugar 6, oil 6, daal 6.
- R24-b (at both month edges): Given Fatima (Large) got ration on `2026-12-01` and Sana (Small) on `2026-12-31`, when the report for `2026-12` is built, then items used is flour 30, rice 15, sugar 6, oil 6, daal 6.
- R24-c (just below and just above the month): Given Imran (Large) got ration on `2026-11-30` and Aisha (Large) on `2027-01-01`, when the report for `2026-12` is built, then items used is 0 for all five items.
- R24-d (only successful rations count): Given stock was exactly one Large package, Fatima (Large) got ration on `2026-12-05`, and Sana's attempt on `2026-12-10` was refused for short stock, when the report for `2026-12` is built, then items used is flour 20, rice 10, sugar 4, oil 4, daal 4.

### R25 eligible families not served
- R25-a: Given Fatima (eligible) got ration on `2026-12-05` and Sana (eligible) got no ration in `2026-12`, when the report for `2026-12` is built, then the not-served list is Sana Khan (`42101-*******-4`) only.
- R25-b (only eligible families): Given Amna (review) and Bilal (not eligible) got no ration in `2026-12`, when the report for `2026-12` is built, then neither is in the not-served list.
- R25-c (at Rs 8,000 per person): Given Aisha at exactly Rs 8,000 per person (Rs 80,000 for 10) got no ration in `2026-12`, when the report is built, then Aisha is in the not-served list.
- R25-d (just above Rs 8,000 per person): Given Amna at Rs 8,001 per person (Rs 80,010 for 10) got no ration in `2026-12`, when the report is built, then Amna is not in the not-served list.
- R25-e (just below Rs 8,000 per person): Given Rosa at Rs 7,999 per person (Rs 79,990 for 10) got no ration in `2026-12`, when the report is built, then Rosa is in the not-served list.
- R25-f (at the month edge): Given Sana got a ration on `2026-12-01`, when the report for `2026-12` is built, then she is not listed; when the report for `2027-01` is built, then she is listed.
- R25-g (order): Given Sana was registered before Rosa and neither got ration in `2026-12`, when the report for `2026-12` is built, then Sana appears before Rosa.

### R26 CSV download
- R26-a: Given the `2026-12` report has families served 2, Orangi 1, Korangi 1, items used flour 30/rice 15/sugar 6/oil 6/daal 6, and not served Sana (`42101-*******-4`), when the report is downloaded, then the CSV file `report-2026-12.csv` has a header row and the same numbers.
- R26-b (all values at 0): Given no rations in `2026-12`, when the report is downloaded, then the CSV still shows all five areas as 0, all five items as 0, and an empty not-served list.
- R26-c (masked CNIC only): Given Sana is in the not-served list, when the report is downloaded, then the CSV contains `42101-*******-4` and not `42101-4567890-4`.
- R26-d (names with a comma): Given an eligible family named `Khan, Sana` got no ration in `2026-12`, when the report is downloaded, then its not-served row shows the name as `"Khan, Sana"` in quotes, so the row still has exactly three columns.

- R31-a: Given the user is on the Report screen, when it is shown, then the menu is there and only Report is marked as the current screen.
- R36-a: Given Fatima (Orangi) got ration on `2026-12-05` and the area is then edited to Malir, when the report for `2026-12` is built, then Malir is 1 and Orangi is 0.
- R36-b: Given Fatima got no ration in `2026-12` and an edit puts the family in review, when the report is built, then Fatima is not in the not-served list.
- R36-c: Given Fatima (Large) got ration on `2026-12-05` and the members are then edited to 4, when the report is built, then items used is still flour 20, rice 10, sugar 4, oil 4, daal 4.
- R36-d: Given Amna was approved and got no ration in `2026-12`, when the report is built, then Amna is in the not-served list.

## 5. Edge cases
- A ration on the 1st or the last day of the month counts; a ration on the last day of the previous month or the first day of the next month does not.
- A family that gets two rations in the same month counts once in R22, once in its area in R23, and once in R25 (it is not in the not-served list).
- A refused attempt never appears in any part of the report: it does not add to counts and does not use stock.
- A month with no rations still shows every area as 0, every item as 0, and no families served.
- A family is judged eligible by its current status (R8). At exactly Rs 8,000 per person it is eligible; at Rs 8,001 it is review and is not listed.
- Families registered after the chosen month: no registration date is stored, so the report treats every currently eligible family as part of the desk. If that family has no ration in the month it appears as not served. (See Section 7.)
- The full CNIC must never appear on the screen or in the CSV; only the masked CNIC is shown.
- A CSV field that contains a comma or quotes must be quoted so the file stays valid.

## 6. Not included
- Reports for a range of months, a whole year, or any date range other than one calendar month.
- Charts, graphs or totals across months.
- Printing (from the brief).
- Per-volunteer, per-package or per-slip reports.
- Downloading family details beyond what the report shows.
- Deleting families, or editing a past ration.
- Returning or cancelling a ration; Feature 3 does not allow it.
- SMS or WhatsApp messages (from the brief).
- User accounts, login or supervisor approvals.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does a family that gets two rations in one month count once or twice? | Once. We count families, not rations. |
| Is the month a calendar month, and which date decides it? | Yes, a calendar month, decided by the ration date. The 1st and last day count; the day before and after do not. |
| Do refused attempts appear in the report? | No. Only successful rations count. |
| Which families are "eligible" in R25? | Only families whose status is eligible. Review and not-eligible families are never listed. |
| What is shown for a family in the not-served list? | The family name and the masked CNIC, in the order the families were registered. Never the full CNIC. |
| Does a family registered after the month appear as not served? | No registration date is kept, so every currently eligible family is counted as part of the desk; if it has no ration in the month it is listed. |
| What is in the CSV and what is it called? | One CSV with the same four parts as the screen, named `report-2026-12.csv`, with masked CNICs only. |
| Is the report shown on screen as well as the CSV? | Yes. The report is shown on screen with a Download button. |
| Which month does the screen show? | The current month by default, and the volunteer can pick another month. |
| What are the report's limits? | Month: the 1st and last day count, the day before and after do not. Eligibility: Rs 8,000 per person is eligible, Rs 8,001 is review and excluded, Rs 7,999 is eligible. |
| (Change 2) If a family's area is edited, which area do older months show? | The current area. Chosen by the developer. |

## 8. Change log
- v1 (2026-12-13): first version, with the defaults for R22 to R26 recorded in Section 7; one item (families registered after the month) is pending client confirmation.
- v2 (2026-12-13): defaults in Section 7 confirmed, including families registered after the month. Added full made-up details for the example families, set out the CSV columns in R26, made R26-d use a not-served family (served families are not named in the CSV), and made the R24-d stock clear.
- v3 (2026-12-14): Change 1, new look.
- v4 (2026-12-14): Change 2, supervisor review and editing families.
