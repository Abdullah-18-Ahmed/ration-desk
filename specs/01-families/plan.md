# Plan: 01 Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write all 51 acceptance tests first in `tests/01-families.test.ts` and watch them fail. Then fill `lib/ration-desk.ts` in small steps, keeping the exported names and inputs. A registration is checked in R10 order, text is trimmed, and nothing is written until every check passes. The status is `floor(income / members)` and every valid family is saved, including review and not-eligible ones. Finally a simple `/families` page calls the desk and saves `DeskData` in the browser.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| tests/01-families.test.ts | New | One test per acceptance criterion, R1-a to R10-e (51 tests) |
| lib/ration-desk.ts | Changed | Builds `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData`; names and shapes stay as they are |
| app/families/page.tsx | New | Registration form, one error message, status, saved-families list with masked CNICs |
| app/page.tsx | Changed | Link to `/families` |

## 3. Data
```
{
  version: 1,
  families: [
    {
      name: "Fatima Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 10,
      income: 40000,
      status: "eligible"
    }
  ]
}
```
- `families` keeps registration order; Feature 4 needs that order later.
- Name, CNIC, phone and area are stored trimmed; CNIC is stored as typed (with its two dashes).
- A refused registration writes nothing: no family, no counter, no partial record.
- `createRationDesk(saved)` restores `families` from saved data; with no saved data it starts with `[]`. Unknown or missing fields from older saves are ignored.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | the six form values | `{ ok: true, status }` or `{ ok: false, error: "clear message" }` | R1–R8, R10 |
| getFamily(cnic) | CNIC text | the saved family, or `undefined` | R7, R9 |
| maskCnic(cnic) | a saved CNIC like `42101-1234567-1` | `42101-*******-1` | R9 |
| createRationDesk(saved?) | saved `DeskData`, or nothing | a desk with the saved families or an empty list | R7, R10 |
| getData() | none | `{ version: 1, families }` for the page to save | R7, R9 |

Internal helpers, not new exports: `trimText`, one small check per field (name, CNIC, phone, area, members, income), `findByCnic`, `statusFor` (uses `Math.floor(income / members)`). Checks run in the R10 order; duplicate CNIC is checked last, after income.

## 5. Screens
`/families` shows a form with name, CNIC, phone, area (the five names in a list), members and income, and a Save button. A refused save shows one message and keeps what was typed. A saved family shows its status. Below the form is the saved list: name, masked CNIC, phone, area, members, income and status. The full CNIC is never printed or logged. The home page links to `/families`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a accepts a valid family | R1-a | tests/01-families.test.ts |
| R1-b rejects an empty head name | R1-b | tests/01-families.test.ts |
| R1-c rejects a spaces-only head name | R1-c | tests/01-families.test.ts |
| R1-d trims spaces around the head name | R1-d | tests/01-families.test.ts |
| R2-a accepts a 5-7-1 CNIC | R2-a | tests/01-families.test.ts |
| R2-b rejects a 4-digit first CNIC part | R2-b | tests/01-families.test.ts |
| R2-c rejects a 6-digit first CNIC part | R2-c | tests/01-families.test.ts |
| R2-d rejects a 6-digit middle CNIC part | R2-d | tests/01-families.test.ts |
| R2-e rejects an 8-digit middle CNIC part | R2-e | tests/01-families.test.ts |
| R2-f rejects a CNIC with no last part | R2-f | tests/01-families.test.ts |
| R2-g rejects a 2-digit last CNIC part | R2-g | tests/01-families.test.ts |
| R2-h rejects slashes in a CNIC | R2-h | tests/01-families.test.ts |
| R2-i rejects a masked CNIC as input | R2-i | tests/01-families.test.ts |
| R3-a accepts an 11-digit phone starting 03 | R3-a | tests/01-families.test.ts |
| R3-b rejects a 10-digit phone | R3-b | tests/01-families.test.ts |
| R3-c rejects a 12-digit phone | R3-c | tests/01-families.test.ts |
| R3-d rejects a phone not starting 03 | R3-d | tests/01-families.test.ts |
| R3-e rejects a phone with a dash | R3-e | tests/01-families.test.ts |
| R4-a accepts Naya Nazimabad | R4-a | tests/01-families.test.ts |
| R4-b trims spaces around the area | R4-b | tests/01-families.test.ts |
| R4-c rejects a lowercase area | R4-c | tests/01-families.test.ts |
| R4-d rejects an area not in the list | R4-d | tests/01-families.test.ts |
| R4-e rejects a double space inside the area | R4-e | tests/01-families.test.ts |
| R5-a accepts 20 members | R5-a | tests/01-families.test.ts |
| R5-b rejects 21 members | R5-b | tests/01-families.test.ts |
| R5-c accepts 1 member | R5-c | tests/01-families.test.ts |
| R5-d rejects 0 members | R5-d | tests/01-families.test.ts |
| R5-e rejects 3.5 members | R5-e | tests/01-families.test.ts |
| R6-a accepts income 0 as eligible | R6-a | tests/01-families.test.ts |
| R6-b accepts income Rs 25,000 | R6-b | tests/01-families.test.ts |
| R6-c rejects a negative income | R6-c | tests/01-families.test.ts |
| R6-d rejects a fractional income | R6-d | tests/01-families.test.ts |
| R7-a rejects a duplicate CNIC and keeps the first family | R7-a | tests/01-families.test.ts |
| R8-a marks Rs 8,000 per person eligible | R8-a | tests/01-families.test.ts |
| R8-b marks Rs 7,999.9 per person eligible | R8-b | tests/01-families.test.ts |
| R8-c rounds Rs 8,000.1 down to eligible | R8-c | tests/01-families.test.ts |
| R8-d rounds Rs 8,000.9 down to eligible | R8-d | tests/01-families.test.ts |
| R8-e marks Rs 8,001 per person review | R8-e | tests/01-families.test.ts |
| R8-f marks Rs 12,000 per person review | R8-f | tests/01-families.test.ts |
| R8-g marks Rs 11,999.9 per person review | R8-g | tests/01-families.test.ts |
| R8-h rounds Rs 12,000.1 down to review | R8-h | tests/01-families.test.ts |
| R8-i rounds Rs 12,000.9 down to review | R8-i | tests/01-families.test.ts |
| R8-j marks Rs 12,001 per person not eligible | R8-j | tests/01-families.test.ts |
| R8-k rounds Rs 8,000.2 down to eligible | R8-k | tests/01-families.test.ts |
| R9-a shows 42101-\\*\\*\\*\\*\\*\\*\\*-1 for a saved family | R9-a | tests/01-families.test.ts |
| R9-b shows 35202-\\*\\*\\*\\*\\*\\*\\*-9 for a saved family | R9-b | tests/01-families.test.ts |
| R10-a saves nothing on an empty name | R10-a | tests/01-families.test.ts |
| R10-b saves nothing on a duplicate CNIC | R10-b | tests/01-families.test.ts |
| R10-c reports the name before a bad CNIC | R10-c | tests/01-families.test.ts |
| R10-d saves once after a corrected retry | R10-d | tests/01-families.test.ts |
| R10-e reports the area before 21 members | R10-e | tests/01-families.test.ts |

## 7. Risks
- Rounding mistakes: `Math.floor` must run before the band check; R8-c, R8-d, R8-h, R8-i and R8-k catch it.
- Message order drifting from R10: tests assert which field the message names, not one exact English sentence, so wording can improve without breaking tests.
- Trimming and duplicates: `getFamily` trims too, so a CNIC typed with spaces still finds the saved family.
- The form sends text, not numbers: the page converts members and income with `Number`; empty or non-numeric text becomes NaN and is refused by R5/R6.
- Old saved data without `families`: treat it as an empty list instead of crashing.
- A full CNIC leaking to the screen or console: the list renders only `maskCnic(...)`, and the page never logs the raw input.
- Next.js 16.5.1 differs from older versions: read the guides in `node_modules/next/dist/docs/` before building the page.
- The page is not covered by Vitest (node environment): check it by hand in the browser, then rely on `npm run build`.

## Change 1: new look (R27, R28)

### Approach
One shared menu and one shared style, used by every screen. Plain CSS in `app/globals.css`, no new library. The Home numbers come from a new rules function, so the screen only shows them. No saved data changes.

### Look
- Calm green: light grey-green page, white cards, green (`#1f7a4d`) menu bar and buttons.
- Menu bar across the top; content in a centred column about 1040px wide (laptop only).
- Forms and sections in cards, lists as tables, statuses as coloured labels that keep the word.
- Success messages in green boxes, error messages in red boxes.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Adds `homeSummary` |
| app/menu.tsx | new | The shared menu; each screen says which one it is |
| app/globals.css | changed | The shared style |
| app/page.tsx | changed | Menu, live numbers and four cards |
| app/families/page.tsx | changed | New look; the family list becomes a table |

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| homeSummary(desk, today) | a desk and a date like `2026-12-14` | { familiesRegistered, lowStockItems, rationsToday } | R28 to R30 |

### Test plan
| Test name | Test file |
|---|---|
| R27-a | tests/01-families.test.ts |
| R27-b | tests/01-families.test.ts |
| R27-c | tests/01-families.test.ts |
| R28-a | tests/01-families.test.ts |
| R28-b | tests/01-families.test.ts |
| R28-c | tests/01-families.test.ts |

Screens are tested by drawing them to text with `react-dom/server`, which is already installed.

### Risks
- A restyled screen could show a full CNIC (R9): check every screen by hand.
- Numbers that load from the browser are not in the drawn text, so check them by hand on the Home screen.

## Change 2: supervisor review and editing (R32 to R34)

### Approach
Two new actions on the desk: one for the supervisor's decision and one for editing. Editing reuses the registration checks, so the rules live in one place. The status is saved with the family, so a decision stays after a refresh. There is no login, so anyone at the desk can press Approve or Reject.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Adds `reviewFamily` and `editFamily` |
| app/families/page.tsx | changed | Approve and Reject on review families; an Edit button that opens the form with the family's details |

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| reviewFamily(cnic, decision) | a CNIC and `"approve"` or `"reject"` | { ok, status } or a message | R32 |
| editFamily(cnic, changes) | a CNIC and name, phone, area, members, income | { ok, status } or a message | R33, R34 |

### Test plan
| Test name | Test file |
|---|---|
| R32-a | tests/01-families.test.ts |
| R32-b | tests/01-families.test.ts |
| R32-c | tests/01-families.test.ts |
| R32-d | tests/01-families.test.ts |
| R32-e | tests/01-families.test.ts |
| R32-f | tests/01-families.test.ts |
| R33-a | tests/01-families.test.ts |
| R33-b | tests/01-families.test.ts |
| R33-c | tests/01-families.test.ts |
| R33-d | tests/01-families.test.ts |
| R33-e | tests/01-families.test.ts |
| R33-f | tests/01-families.test.ts |
| R34-a | tests/01-families.test.ts |
| R34-b | tests/01-families.test.ts |
| R34-c | tests/01-families.test.ts |
| R34-d | tests/01-families.test.ts |
| R34-e | tests/01-families.test.ts |

### Risks
- The edit form must show the CNIC masked and not let it be typed over (R9, R33): check by hand.
- A refused edit must not half-save: the tests compare the whole family before and after.
