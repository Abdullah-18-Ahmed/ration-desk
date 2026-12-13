# Spec: Register a family

- Feature: 01 Families
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers write families in a paper register and some families collect twice. The desk cannot tell quickly who qualifies. This feature gives the desk one record per family and a status (eligible, review, not eligible) the moment the family registers, so ration goes to the right people.

## 2. User stories
- As a volunteer, I want to register a family with the head's name, CNIC, phone, area, members and monthly income, so that the desk has one record for it.
- As a volunteer, I want the app to check the details as I type, so that a bad CNIC, phone or number is not saved.
- As a volunteer, I want one clear message when something is wrong, so that I know what to fix before saving.
- As a volunteer, I want to see a family's status at once, so that I can tell the family what happens next.
- As a supervisor, I want the status to follow income per person, so that only the right families get ration.
- As a volunteer, I want CNICs masked on the screen, so that a full CNIC is never shown.

## 3. Rules
- R1: The head of the family must have a name. Spaces before and after are removed; an empty name, or one made only of spaces, is refused.
- R2: The CNIC must be exactly 5 digits, a dash, 7 digits, a dash, 1 digit, like `42101-1234567-1`. Only the digits 0–9 and the two dashes are allowed; a masked CNIC is not valid input.
- R3: The phone must be exactly 11 digits starting with `03`, like `03001234567`. No spaces or dashes.
- R4: The area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Spaces before and after are removed; otherwise the name must match exactly.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family is a whole number of rupees. 0 is allowed; negative amounts and fractions are refused.
- R7: A CNIC can be registered only once. A second family with the same CNIC is refused, and the first family does not change.
- R8: The status comes from income per person: income ÷ members, rounded down to whole rupees first.
  - Rs 8,000 or less: **eligible**
  - More than Rs 8,000 and up to Rs 12,000: **review** (saved, but no ration yet)
  - More than Rs 12,000: **not eligible**
  - Review and not-eligible families are saved with their status.
- R9: The screen never shows a full CNIC. It shows the first 5 digits, 7 stars and the last digit, like `42101-*******-1`.
- R10: If any detail is wrong, nothing is saved and one clear message says what to fix. When several details are wrong, the message is for the first wrong field in this order: name, CNIC, phone, area, members, income; the duplicate-CNIC check comes last.

- R27 (Change 1): Every screen shows the same menu with five links, in this order: Home, Families, Stock, Distribution, Report. The menu marks the screen the user is on. The Home screen also shows a card that opens each of the other four screens.
- R28 (Change 1): The Home screen shows how many families are registered. Every registered family counts, whatever its status. A refused registration does not count.
- R32 (Change 2): A supervisor can approve or reject a family whose status is review. Approve makes it eligible; reject makes it not eligible. A family that is not in review, or a CNIC that is not registered, is refused with a clear message and nothing changes. The message never shows a full CNIC.
- R33 (Change 2): A registered family's head name, phone, area, members and income can be edited. The CNIC cannot be changed. The new details follow the same checks as registration (R1 and R3 to R6), with one message for the first wrong field in the order name, phone, area, members, income. A refused edit changes nothing. An edit keeps the family's place in the registration order.
- R34 (Change 2): If an edit changes members or income, the status is worked out again from R8, even if a supervisor had approved or rejected the family. If neither changes, the status stays as it was.

## 4. Acceptance criteria
- R1-a: Given the head's name is `Fatima Bibi` and the other details are valid (CNIC `42101-1234567-1`, phone `03001234567`, area Orangi, 10 members, income Rs 40,000), when the family is registered, then it is accepted and saved as eligible.
- R1-b: Given the head's name is empty, when the family is registered with valid other details, then it is refused with one message saying the head's name is required, and nothing is saved.
- R1-c: Given the head's name is three spaces, when the family is registered, then it is refused and nothing is saved.
- R1-d: Given the head's name is `  Ali Raza  `, when the family is registered, then it is saved with the name `Ali Raza`.
- R2-a: Given CNIC `42101-1234567-1` (5-7-1 digits), when the family is registered, then it is accepted.
- R2-b: Given CNIC `4210-1234567-1` (first part 4 digits), when the family is registered, then it is refused.
- R2-c: Given CNIC `421011-1234567-1` (first part 6 digits), when the family is registered, then it is refused.
- R2-d: Given CNIC `42101-123456-1` (middle 6 digits), when the family is registered, then it is refused.
- R2-e: Given CNIC `42101-12345678-1` (middle 8 digits), when the family is registered, then it is refused.
- R2-f: Given CNIC `42101-1234567` (last part missing), when the family is registered, then it is refused.
- R2-g: Given CNIC `42101-1234567-12` (last part 2 digits), when the family is registered, then it is refused.
- R2-h: Given CNIC `42101/1234567/1` (slashes instead of dashes), when the family is registered, then it is refused.
- R2-i: Given CNIC `42101-*******-1` (already masked), when the family is registered, then it is refused.
- R3-a: Given phone `03001234567` (11 digits starting 03), when the family is registered, then it is accepted.
- R3-b: Given phone `0300123456` (10 digits), when the family is registered, then it is refused.
- R3-c: Given phone `030012345678` (12 digits), when the family is registered, then it is refused.
- R3-d: Given phone `04001234567` (starts with 04), when the family is registered, then it is refused.
- R3-e: Given phone `0300-1234567` (dash inside), when the family is registered, then it is refused.
- R4-a: Given area `Naya Nazimabad`, when the family is registered, then it is accepted.
- R4-b: Given area `  Orangi  `, when the family is registered, then it is saved with area `Orangi`.
- R4-c: Given area `orangi`, when the family is registered, then it is refused because it is not one of the five areas.
- R4-d: Given area `Nazimabad`, when the family is registered, then it is refused.
- R4-e: Given area `Naya  Nazimabad` with two spaces inside, when the family is registered, then it is refused.
- R5-a: Given 20 members (the upper limit), when the family is registered, then it is accepted.
- R5-b: Given 21 members (just above the limit), when the family is registered, then it is refused.
- R5-c: Given 1 member (the lower limit), when the family is registered, then it is accepted.
- R5-d: Given 0 members (just below the limit), when the family is registered, then it is refused.
- R5-e: Given 3.5 members, when the family is registered, then it is refused.
- R6-a: Given income 0 and 10 members, when the family is registered, then it is accepted as eligible (0 per person).
- R6-b: Given income Rs 25,000 and 10 members, when the family is registered, then it is accepted.
- R6-c: Given income −1, when the family is registered, then it is refused.
- R6-d: Given income Rs 1,500.5, when the family is registered, then it is refused.
- R7-a: Given a family with CNIC `42101-1234567-1` is saved, when a second family registers with the same CNIC and name `Bilal Khan`, then it is refused, the first family is unchanged and only one family has that CNIC.
- R8-a: Given income Rs 80,000 and 10 members (Rs 8,000 per person), when the family is registered, then the status is eligible.
- R8-b: Given income Rs 79,999 and 10 members (Rs 7,999.9, rounded down to 7,999), when the family is registered, then the status is eligible.
- R8-c: Given income Rs 80,001 and 10 members (Rs 8,000.1, rounded down to 8,000), when the family is registered, then the status is eligible.
- R8-d: Given income Rs 80,009 and 10 members (Rs 8,000.9, rounded down to 8,000), when the family is registered, then the status is eligible.
- R8-e: Given income Rs 80,010 and 10 members (Rs 8,001 per person), when the family is registered, then the status is review.
- R8-f: Given income Rs 120,000 and 10 members (Rs 12,000 per person), when the family is registered, then the status is review.
- R8-g: Given income Rs 119,999 and 10 members (Rs 11,999.9, rounded down to 11,999), when the family is registered, then the status is review.
- R8-h: Given income Rs 120,001 and 10 members (Rs 12,000.1, rounded down to 12,000), when the family is registered, then the status is review.
- R8-i: Given income Rs 120,009 and 10 members (Rs 12,000.9, rounded down to 12,000), when the family is registered, then the status is review.
- R8-j: Given income Rs 120,010 and 10 members (Rs 12,001 per person), when the family is registered, then the status is not eligible.
- R8-k: Given income Rs 40,001 and 5 members (Rs 8,000.2, rounded down to 8,000), when the family is registered, then the status is eligible.
- R9-a: Given a saved family with CNIC `42101-1234567-1`, when the family is shown, then the CNIC reads `42101-*******-1` and the full CNIC does not appear.
- R9-b: Given a saved family with CNIC `35202-7654321-9`, when the family is shown, then the CNIC reads `35202-*******-9`.
- R10-a: Given the name is empty and all other details are valid, when the family is registered, then it is refused, one message about the name is shown, and the number of saved families does not change.
- R10-b: Given a CNIC that is already saved, when it is registered again, then it is refused, one message about the duplicate CNIC is shown, and no second family is saved.
- R10-c: Given the name is empty and the CNIC is `4210-1234567-1`, when the family is registered, then the single message is about the name and nothing is saved.
- R10-d: Given a first attempt was refused for phone `0300123456`, when the volunteer corrects it to `03001234567` and registers again, then the family is saved exactly once.
- R10-e: Given the area is empty and there are 21 members, when the family is registered, then the single message is about the area and nothing is saved.

- R27-a: Given the user is on the Families screen, when it is shown, then the menu has the links Home, Families, Stock, Distribution, Report, in that order.
- R27-b: Given the user is on the Stock screen, when it is shown, then Stock is marked as the current screen and no other link is.
- R27-c: Given the user is on the Home screen, when it is shown, then there is a card that opens each of Families, Stock, Distribution and Report.
- R28-a: Given a new desk, when the Home numbers are worked out, then families registered is 0.
- R28-b: Given one eligible, one review and one not-eligible family are registered, when the Home numbers are worked out, then families registered is 3.
- R28-c: Given one family is registered and a second registration with the same CNIC is refused, when the Home numbers are worked out, then families registered is 1.
- R32-a: Given Amna is in review (10 members, income Rs 80,010), when the supervisor approves, then Amna is eligible.
- R32-b: Given Amna is in review, when the supervisor rejects, then Amna is not eligible.
- R32-c: Given Fatima is eligible, when the supervisor tries to reject, then it is refused and Fatima stays eligible.
- R32-d: Given Bilal is not eligible, when the supervisor tries to approve, then it is refused and Bilal stays not eligible.
- R32-e: Given CNIC `42101-9999999-9` is not registered, when the supervisor tries to approve it, then it is refused and the message shows `42101-*******-9`, not the full CNIC.
- R32-f: Given Amna was approved, when the saved data is opened again, then Amna is still eligible.
- R33-a: Given Fatima is registered, when the name is edited to `  Fatima Noor  `, the phone to `03111234567` and the area to Korangi, then the new details are saved with the name `Fatima Noor`.
- R33-b: Given Fatima is registered, when an edit has phone `0300123456` (10 digits), then it is refused and no detail changes.
- R33-c: Given Fatima is registered, when an edit has an empty name and 21 members, then the single message is about the name.
- R33-d: Given Fatima is registered, when members is edited to 20, then it is accepted; when it is edited to 21, then it is refused.
- R33-e: Given CNIC `42101-9999999-9` is not registered, when an edit is tried, then it is refused and the message shows the masked CNIC only.
- R33-f: Given Fatima was registered before Sana, when Fatima's name is edited, then the CNIC is the same and Fatima is still before Sana.
- R34-a: Given Fatima is eligible with 10 members, when the income is edited to Rs 80,010, then Fatima is in review.
- R34-b: Given Amna is in review, when the income is edited to Rs 80,000, then Amna is eligible.
- R34-c: Given Amna was approved, when only the name is edited, then Amna stays eligible.
- R34-d: Given Amna was approved, when the income is edited to Rs 80,020 (still in the review range), then Amna is in review again.
- R34-e: Given Amna was rejected, when the members are edited to 11 (Rs 7,273 per person), then Amna is eligible.

## 5. Edge cases
- Spaces around the name, CNIC, phone and area are removed before checking; ` 42101-1234567-1 ` is accepted as `42101-1234567-1`.
- A CNIC with spaces around it is the same CNIC for R7, so it is a duplicate.
- A failed registration does not reserve the CNIC: a later valid family with the same CNIC is accepted.
- Digits from other scripts (for example `۴۲۱۰۱-۱۲۳۴۵۶۷-۱`) are refused because only 0–9 are allowed.
- A very large income (for example Rs 999,999,999) is accepted and marked not eligible.
- Exactly Rs 8,000.9 per person counts as Rs 8,000 (eligible); exactly Rs 12,000.9 counts as Rs 12,000 (review).
- A review family is saved with status review and gets no ration until a supervisor approves it (R32).

## 6. Not included
- Deleting a family (from the brief), or changing a CNIC.
- A history of edits or supervisor decisions.
- Changing a status by hand, other than approving or rejecting a review family.
- User accounts, login or supervisor roles.
- SMS or WhatsApp messages, and printing.
- Member names, ages or other member details.
- Duplicate checks by phone or name; only the CNIC is checked.

- A layout for phones (Change 1 is for laptops only).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What if income ÷ members is not a whole number? | Round down to whole rupees first, then compare. 8,000.9 counts as 8,000 (eligible); 12,000.9 counts as 12,000 (review); 12,001 is not eligible. |
| Do spaces around text fields matter? | Spaces before and after the name, CNIC, phone and area are removed. A masked CNIC is not accepted as input. |
| Is income 0 allowed? Are decimal members allowed? | Income 0 is allowed. Members must be a whole number from 1 to 20. |
| When several fields are wrong, what is shown? | One message for the first wrong field, in this order: name, CNIC, phone, area, members, income; the duplicate-CNIC check is last. |

| (Change 1) Which families does the Home number count? | All registered families. Chosen by the developer. |
| (Change 1) Which screen sizes must the new look fit? | Laptop only. Chosen by the developer. |
| (Change 2) How would the supervisor mark a review family eligible if editing is not in this version? | Review, plus editing names and families, comes in version 2. This change is that version. |
| (Change 2) Can the supervisor approve only, or also reject? | Approve or reject. Chosen by the developer. |
| (Change 2) Which details can be edited? | All except the CNIC. Chosen by the developer. |
| (Change 2) What happens to the status after an edit? | Worked out again if members or income changed. Chosen by the developer. |

## 8. Change log
- v1 (2026-12-13): first version, with the client meeting answers.
- v2 (2026-12-14): Change 1, new look.
- v3 (2026-12-14): Change 2, supervisor review and editing families.
