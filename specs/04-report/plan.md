# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the report from the rations Feature 3 already saves. Only successful rations are saved, so refused attempts never reach the report. A ration is in the month when its date starts with the month (`2026-12-…`), so no date maths is needed. The numbers come from `getMonthlyReport`, and a new rules function turns them into CSV text. The report screen only shows the numbers and starts the download.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Builds getMonthlyReport; adds monthlyReportCsv and a small CSV-quoting helper |
| tests/04-report.test.ts | new | 22 tests, one for every acceptance criterion |
| app/report/page.tsx | new | The report screen: month picker, the four parts, Download CSV button |
| app/page.tsx | changed | A link to the report screen |
| AGENTS.md, CLAUDE.md | changed | Section 10 lists the new contract name monthlyReportCsv |

## 3. Data
Nothing new is saved. The report reads the saved families (in registration order) and rations.
```
getMonthlyReport("2026-12") →
{ familiesServed: 2,
  byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 1, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42101-6789012-6"] }   // full CNICs; masked only on screen and in the CSV
```
The CSV for the same month:
```
Part,Label,Value
Month,2026-12,
Families served,,2
Area,Naya Nazimabad,0
Area,Orangi,1
Area,Korangi,1
Area,Lyari,0
Area,Malir,0
Item used,flour (kg),30
Item used,rice (kg),15
Item used,sugar (kg),6
Item used,oil (litres),6
Item used,daal (kg),6
Not served,Aisha Noor,42101-*******-6
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | a month like `2026-12` | MonthlyReport (type unchanged) | R22 to R25 |
| monthlyReportCsv(desk, month) | a desk and a month like `2026-12` | { fileName: "report-2026-12.csv", csv } | R26 |
| maskCnic(cnic) | a CNIC | the masked CNIC (already built) | R25, R26 |

Notes:
- Rations in the month are the ones whose date starts with the month. The 1st and the last day are in; 11-30 and 01-01 are out.
- familiesServed counts the different CNICs among those rations, so two rations for one family count once.
- byArea starts every area at 0, then adds 1 to each served family's registered area.
- stockUsed starts every item at 0, then adds the amounts of every ration in the month.
- notServed is every family whose status is eligible and whose CNIC is not among the served ones, in registration order.
- monthlyReportCsv calls getMonthlyReport, looks up each name with getFamily, and masks each CNIC. A field with a comma, a quote or a new line is put in quotes, with each quote doubled. Rows are joined with `\n`.

## 5. Screens
The report screen has:
- A month picker, set to this month by default.
- Families served, a table with all five areas, and a table with all five items and their units.
- The not-served list showing names and masked CNICs, or "Every eligible family was served" when it is empty.
- A Download CSV button that saves `report-YYYY-MM.csv`.

The screen loads the whole desk from the browser (key `ration-desk`) and never changes it. A link on the home page opens this screen.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: two families in the month count 2 | R22-a | tests/04-report.test.ts |
| R22-b: rations on the 1st and the 31st both count | R22-b | tests/04-report.test.ts |
| R22-c: rations on 11-30 and 01-01 do not count | R22-c | tests/04-report.test.ts |
| R22-d: a family with two rations counts once | R22-d | tests/04-report.test.ts |
| R23-a: one in Orangi, one in Korangi, others 0 | R23-a | tests/04-report.test.ts |
| R23-b: a family with two rations counts once in its area | R23-b | tests/04-report.test.ts |
| R23-c: all five areas are 0 when nobody was served | R23-c | tests/04-report.test.ts |
| R24-a: Large plus Small uses 30/15/6/6/6 | R24-a | tests/04-report.test.ts |
| R24-b: rations on the month edges are used | R24-b | tests/04-report.test.ts |
| R24-c: rations outside the month use nothing | R24-c | tests/04-report.test.ts |
| R24-d: a refused attempt uses nothing | R24-d | tests/04-report.test.ts |
| R25-a: an eligible family with no ration is listed | R25-a | tests/04-report.test.ts |
| R25-b: review and not-eligible families are not listed | R25-b | tests/04-report.test.ts |
| R25-c: Rs 8,000 per person is listed | R25-c | tests/04-report.test.ts |
| R25-d: Rs 8,001 per person is not listed | R25-d | tests/04-report.test.ts |
| R25-e: Rs 7,999 per person is listed | R25-e | tests/04-report.test.ts |
| R25-f: served on 12-01 is listed in January, not December | R25-f | tests/04-report.test.ts |
| R25-g: the list keeps registration order | R25-g | tests/04-report.test.ts |
| R26-a: the CSV has a header row, the file name and the same numbers | R26-a | tests/04-report.test.ts |
| R26-b: an empty month shows all areas and items as 0 | R26-b | tests/04-report.test.ts |
| R26-c: the CSV has the masked CNIC, not the full one | R26-c | tests/04-report.test.ts |
| R26-d: a name with a comma is quoted | R26-d | tests/04-report.test.ts |

## 7. Risks
- The contract's notServed holds full CNICs. The screen and the CSV must mask every CNIC; R26-c checks this for the CSV, and the screen is checked by hand.
- A family's status is its current status (R8). Without a registration date, a family registered later still appears as not served in earlier months; the client accepted this.
- R18 is a 30-day window, so a second ration in the same month is possible only on the 1st and then the 31st (day 30). The R22-d and R23-b tests use exactly those dates.
- A month string that is not `YYYY-MM` matches no rations, so the report shows zeros. The screen's month picker only sends valid months.
- Names with commas or quotes would break the CSV columns without quoting; R26-d checks this.
- The download uses a browser Blob, so it cannot be unit-tested; the CSV text itself is tested in lib.

## Change 1: new look (R31)

The Report screen gets the shared menu and style (see the 01 Families plan). Report rules and the CSV do not change.

| Test name | Test file |
|---|---|
| R31-a | tests/04-report.test.ts |

## Change 2: current details in the report (R36)

No new code is expected: the report already reads the saved families and rations.

| Test name | Test file |
|---|---|
| R36-a | tests/04-report.test.ts |
| R36-b | tests/04-report.test.ts |
| R36-c | tests/04-report.test.ts |
| R36-d | tests/04-report.test.ts |
