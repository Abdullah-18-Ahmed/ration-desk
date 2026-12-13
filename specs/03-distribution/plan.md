# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep the distribution rules in the rules file and reuse the package helper from Feature 2. Build the checks in a workable order: registration and status first, then a successful ration (stock cut, record, slip), then the 30-day window, then the all-items stock check. This order differs from the rule numbers because the 30-day rule and the slip counter need saved rations to work. The screen always sends today's date and saves the whole desk.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Keeps a list of rations; distribute; saves rations in getData |
| tests/03-distribution.test.ts | new | 25 tests, one for every acceptance criterion |
| app/distribution/page.tsx | new | The distribution screen: CNIC, today's date, one message, today's slips |
| app/page.tsx | changed | A link to the distribution screen |

## 3. Data
The saved desk gains a `distributions` list. Each successful ration keeps the family, the date, the slip and the five amounts given. Missing or invalid saved lists become empty.
```
{ version: 1,
  families: [
    { name: "Fatima Bibi", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 10, income: 40000, status: "eligible" } ],
  stock: { flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 },
  distributions: [
    { cnic: "42101-1234567-1", date: "2026-12-05", slip: "2026-12-001",
      items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } } ] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | the CNIC typed in, a date like `2026-12-05` | { ok: true, slip, package } or { ok: false, error } | R16 to R21 |
| packageFor(members) | family size | the five package amounts (already built) | R19 |
| createRationDesk(saved) | a saved desk, or nothing | a desk that loads the ration list | R18, R21 |
| getData() | nothing | the desk data with a copy of the ration list | saves R16 to R21 |

Notes:
- Refusal order: not registered, then status, then 30 days, then stock. One clear message each time.
- A CNIC is trimmed before lookup. Messages and lists show the masked CNIC, never the full one.
- Dates are date-only. The 30-day check compares calendar days, not clock times; day 30 is allowed.
- All five items are checked before anything is changed. If one is short, nothing is touched.
- The slip counter is the number of successful rations saved for that year and month, plus 1, written with 3 digits. It starts at 001 each month.
- A success records the date and the amounts given, so the next 30-day check and the slip counter can use them.
- A refused attempt records nothing and uses no slip number.

## 5. Screens
The distribution screen has:
- A CNIC box, today's date shown but not editable, and a Give ration button.
- One message: the slip and package on success, or one clear refusal reason.
- A short list of today's rations with the masked CNIC and slip number.

The screen loads the whole desk from the browser and saves the whole desk after a success, so families and stock are kept. A link on the home page opens this screen.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family gets ration | R16-a | tests/03-distribution.test.ts |
| R16-b: a review family is refused | R16-b | tests/03-distribution.test.ts |
| R16-c: a not-eligible family is refused | R16-c | tests/03-distribution.test.ts |
| R16-d: eligible at exactly Rs 8,000 is accepted | R16-d | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused and masked | R17-a | tests/03-distribution.test.ts |
| R17-b: a registered CNIC is accepted | R17-b | tests/03-distribution.test.ts |
| R18-a: a first ration is accepted | R18-a | tests/03-distribution.test.ts |
| R18-b: 29 days after the last ration is refused | R18-b | tests/03-distribution.test.ts |
| R18-c: 30 days after the last ration is accepted | R18-c | tests/03-distribution.test.ts |
| R18-d: 31 days after the last ration is accepted | R18-d | tests/03-distribution.test.ts |
| R18-e: refused on day 29, accepted on day 30 | R18-e | tests/03-distribution.test.ts |
| R19-a: a Small family with exact stock is accepted | R19-a | tests/03-distribution.test.ts |
| R19-b: a Small family with oil 1 is refused and unchanged | R19-b | tests/03-distribution.test.ts |
| R19-c: a Small family with oil 3 is accepted and leaves 1 | R19-c | tests/03-distribution.test.ts |
| R19-d: a Large family with exact stock is accepted | R19-d | tests/03-distribution.test.ts |
| R19-e: a Large family with flour 19 is refused | R19-e | tests/03-distribution.test.ts |
| R19-f: a Large family with sugar 5 is accepted and leaves 1 | R19-f | tests/03-distribution.test.ts |
| R19-g: a Large family with daal 0 is refused, others unchanged | R19-g | tests/03-distribution.test.ts |
| R20-a: a Small ration cuts stock by 10/5/2/2/2 | R20-a | tests/03-distribution.test.ts |
| R20-b: a Large ration cuts stock by 20/10/4/4/4 | R20-b | tests/03-distribution.test.ts |
| R21-a: the first December slip is 001 | R21-a | tests/03-distribution.test.ts |
| R21-b: the second December slip is 002 | R21-b | tests/03-distribution.test.ts |
| R21-c: the first January slip is 001 | R21-c | tests/03-distribution.test.ts |
| R21-d: a refused attempt uses no number | R21-d | tests/03-distribution.test.ts |
| R21-e: two rations in one day get 001 and 002 | R21-e | tests/03-distribution.test.ts |

## 7. Risks
- R16 is also used in Feature 2 for the stock correction. The two sets of tests live in different files; test reports must name the feature to avoid confusion.
- The 30-day check needs saved rations, so the success path (stock cut, record, slip) is built before the 30-day check. Do not skip the record, or R18 cannot work.
- Date maths across months and years: use date-only values, and test 29/30/31 days plus the December to January case.
- The slip counter must be saved. Reload the desk from getData and check the next slip continues.
- More than 999 rations in one month would grow past 3 digits; the counter simply gets longer, which the spec does not forbid.
- Every message and list must show the masked CNIC; the full CNIC is only typed in.
- A short item must stop the whole ration before any deduction. Test daal 0 and check the other four amounts are unchanged.
- The screen must save the whole desk, not only the ration list, or families and stock can disappear.
- The screen's date comes from the browser's local date; tests pass their own dates.

## Change 1: new look (R30)

The Distribution screen gets the shared menu and style (see the 01 Families plan). The Home rations number comes from `homeSummary`.

| Test name | Test file |
|---|---|
| R30-a | tests/03-distribution.test.ts |
| R30-b | tests/03-distribution.test.ts |
| R30-c | tests/03-distribution.test.ts |

## Change 2: current status and members (R35)

No new code is expected: giving ration already reads the saved family. The tests prove it.

| Test name | Test file |
|---|---|
| R35-a | tests/03-distribution.test.ts |
| R35-b | tests/03-distribution.test.ts |
| R35-c | tests/03-distribution.test.ts |
| R35-d | tests/03-distribution.test.ts |
