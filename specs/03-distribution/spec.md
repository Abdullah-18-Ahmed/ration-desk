# Spec: Distribution day

- Feature: 03 Distribution
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Once a month the desk hands free ration to the families it serves. Today the paper register lets some families collect twice, and stock and slips do not add up. This feature gives one ration to an eligible family, takes the right amounts from stock, and gives every ration a slip number.

## 2. User stories
- As a volunteer, I want to hand ration to an eligible family, so that they get their monthly package.
- As a volunteer, I want the app to stop a second ration within 30 days, so that nobody collects twice.
- As a volunteer, I want to see why a ration was refused, so that I can explain it at the desk.
- As a volunteer, I want a slip number for each ration, so that the desk has a record.
- As the lead, I want the stock reduced by what was given, so that the counts stay true.

## 3. Rules
- R16: Only eligible families get ration. A review family and a not-eligible family are refused with a clear message, and nothing changes.
- R17: A CNIC that is not registered is refused. The message never shows the full CNIC; it shows the masked CNIC like `42101-*******-9`.
- R18: A family gets ration at most once in every 30 days, counted from its last successful ration. The 30th day is allowed. A refused attempt does not reset the 30 days. The date is the day the ration is given, and the screen always uses today.
- R19: The family gets the package for its size: Small for 1 to 4 members, Large for 5 to 20 members. If any item is not enough, the whole ration is refused and nothing changes: no stock is taken, no slip is made, and no ration is recorded.
- R20: A successful ration takes the package amounts from stock. Stock never goes below 0.
- R21: Every successful ration gets a slip number in the form `2026-12-001`: the year, the month, then a counter that starts at 001 and resets each calendar month. A refused attempt gets no slip number.

> Note: Feature 2 also uses the number R16 for the stock correction. In this feature, R16 is the client brief's rule: only eligible families get ration.

- R30 (Change 1): The Home screen shows how many rations were given today. Only successful rations dated today count.
- R35 (Change 2): Giving ration uses the family's current status and members. A family approved by the supervisor can get ration and a rejected one cannot. Editing a family does not change past rations or restart the 30 days.

## 4. Acceptance criteria
- R16-a: Given Fatima Bibi is eligible (10 members, income Rs 40,000, Rs 4,000 each) and stock is 60/30/10/10/10, when she is given ration, then it is accepted and she gets the Large package.
- R16-b: Given Amna is a review family (10 members, income Rs 80,010, Rs 8,001 each) and stock is full, when she is given ration, then it is refused with a clear message, the stock does not change, and no slip is made.
- R16-c: Given Bilal is not eligible (10 members, income Rs 120,010, Rs 12,001 each) and stock is full, when he is given ration, then it is refused with a clear message, the stock does not change, and no slip is made.
- R16-d: Given Sana is eligible at exactly Rs 8,000 each (10 members, income Rs 80,000) and stock is full, when she is given ration, then it is accepted.
- R17-a: Given the CNIC `42101-9999999-9` is not registered, when it is entered, then the ration is refused, the stock does not change, no slip is made, and the message shows `42101-*******-9` and not the full CNIC.
- R17-b: Given the CNIC `42101-1234567-1` is registered and eligible, when it is entered with enough stock, then the ration is accepted.
- R18-a: Given a family has never had ration, when it is given ration, then it is accepted.
- R18-b: Given a family last got ration on `2026-12-01`, when it is tried on `2026-12-30` (29 days), then it is refused, the stock does not change, and no slip is made.
- R18-c: Given a family last got ration on `2026-12-01`, when it is tried on `2026-12-31` (30 days), then it is accepted.
- R18-d: Given a family last got ration on `2026-12-01`, when it is tried on `2027-01-01` (31 days), then it is accepted.
- R18-e: Given a family last got ration on `2026-12-20`, when it is tried on `2027-01-18` and refused, then tried again on `2027-01-19` (30 days), then the second try is accepted.
- R19-a: Given a Small family (4 members) and stock exactly 10/5/2/2/2, when it is given ration, then it is accepted.
- R19-b: Given a Small family and stock 10/5/2/1/2 (oil 1, just below 2), when it is given ration, then it is refused and the stock stays 10/5/2/1/2.
- R19-c: Given a Small family and stock 10/5/2/3/2 (oil 3, just above 2), when it is given ration, then it is accepted and oil is left at 1.
- R19-d: Given a Large family (5 members) and stock exactly 20/10/4/4/4, when it is given ration, then it is accepted.
- R19-e: Given a Large family and stock 19/10/4/4/4 (flour 19, just below 20), when it is given ration, then it is refused and the stock stays 19/10/4/4/4.
- R19-f: Given a Large family and stock 20/10/5/4/4 (sugar 5, just above 4), when it is given ration, then it is accepted and sugar is left at 1.
- R19-g: Given a Large family and stock 20/10/4/4/0 (daal 0), when it is given ration, then it is refused and the other four amounts stay 20/10/4/4.
- R20-a: Given a Small family and stock 30/15/10/10/10, when it is given ration, then the stock becomes 20/10/8/8/8.
- R20-b: Given a Large family and stock 60/30/10/10/10, when it is given ration, then the stock becomes 40/20/6/6/6.
- R21-a: Given no ration has been given in December 2026, when an eligible family is given ration on `2026-12-05`, then the slip is `2026-12-001`.
- R21-b: Given one ration was given in December 2026, when another eligible family is given ration on `2026-12-20`, then the slip is `2026-12-002`.
- R21-c: Given December 2026 ended with slip `2026-12-002`, when an eligible family is given ration on `2027-01-05`, then the slip is `2027-01-001`.
- R21-d: Given no ration has been given in December 2026, when an attempt is refused and then an eligible family is given ration, then the slip is `2026-12-001`.
- R21-e: Given two eligible families are given ration on the same day, then their slips are `2026-12-001` and `2026-12-002`.

- R30-a: Given two families got ration on `2026-12-14`, when the Home numbers are worked out for `2026-12-14`, then rations today is 2.
- R30-b: Given a family got ration on `2026-12-13`, when the Home numbers are worked out for `2026-12-14`, then rations today is 0.
- R30-c: Given one family got ration on `2026-12-14` and another family's attempt that day was refused for short stock, when the Home numbers are worked out for `2026-12-14`, then rations today is 1.
- R35-a: Given Amna was approved and stock is full, when Amna is given ration, then it is accepted.
- R35-b: Given Amna was rejected and stock is full, when Amna is given ration, then it is refused and the stock does not change.
- R35-c: Given Fatima's members are edited from 10 to 4 and Fatima stays eligible, when Fatima is given ration, then it is the Small package.
- R35-d: Given Fatima got ration on `2026-12-01` and was then edited, when Fatima is tried on `2026-12-30`, then it is refused for the 30 days.

## 5. Edge cases
- Day 30 is allowed; day 29 is refused. The 30 days may cross a month, for example `2026-12-20` to `2027-01-19`.
- A refused attempt does not reset the 30 days and does not use a slip number.
- Stock exactly equal to the package is allowed and leaves 0.
- Stock one above the package is allowed and leaves 1.
- One short item refuses the whole ration; there is no partial ration and no item is taken.
- A review or not-eligible family is refused even when stock is full.
- The slip counter resets on the first day of a new month; `2026-12-003` is followed by `2027-01-001`.
- Two families on the same day get consecutive numbers, not the same slip.
- A message for an unknown CNIC shows the masked CNIC only.
- The screen always uses today's date; a volunteer cannot backdate a ration.
- A successful ration may leave an item low; the Feature 2 warning then updates.
- When more than one refusal applies, one message is shown in this order: not registered, then status, then 30 days, then stock.

## 6. Not included
- Approving, rejecting or editing a family on this screen; that is on the Families screen (R32 to R34).
- Part rations, smaller packages or swaps for a missing item.
- Collecting ration by a person other than the family's head CNIC.
- Editing, cancelling or returning a ration after it is given.
- Reprinting a slip, or printing in general (from the brief).
- SMS or WhatsApp messages (from the brief).
- A fixed distribution day; a ration can be given on any day.
- Reports of who got ration or what was used; that is Feature 4.
- Changing the package sizes; those are Feature 2.
- Backdating a ration.
- Deleting families.
- Stock kept separately for each area.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean? | 30 days from the family's last ration. The 30th day is allowed. |
| What is the slip number format? | Year, month, then a counter starting at 001 each month, like `2026-12-001`. |
| Can a volunteer choose an earlier date? | No. The screen always uses today's date. |
| Who gets ration? | Only eligible families. Review and not-eligible families are refused. |
| Does a refused attempt use a slip or reset the 30 days? | No. Only a successful ration counts. |
| (Change 2) Can a family approved by a supervisor get ration? | Yes, it is eligible like any other. |

## 8. Change log
- v1 (2026-12-13): first version, with the client meeting answers.
- v2 (2026-12-14): Change 1, new look.
- v3 (2026-12-14): Change 2, supervisor review and editing families.
