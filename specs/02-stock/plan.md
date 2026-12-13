# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock rules in one file of pure functions. Each desk holds its own stock, starting at 0 for all five items, and the page saves the whole desk in the browser. Write the tests for each group of criteria first, watch them fail, then build the rules. Add a small package helper so R13 can be checked now and used again when ration is handed out. Add a correction action for R16 because the contract has no way to set a total today.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Stock state starting at 0; addStock, getStock, getLowStockItems, correctStock and packageFor; getData saves the stock |
| tests/02-stock.test.ts | new | 33 tests, one for every acceptance criterion |
| app/stock/page.tsx | new | The stock screen: add form, table, correction, low warning and the two packages |
| app/page.tsx | changed | A link to the stock screen |
| AGENTS.md | changed | Add the new names packageFor and correctStock to the function list in section 10 |

## 3. Data
The saved desk gains a `stock` record with all five items. Missing or invalid saved amounts become 0, so an older save still opens.
```
{ version: 1,
  families: [
    { name: "Fatima Bibi", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 10, income: 40000, status: "eligible" } ],
  stock: { flour: 12, rice: 5, sugar: 0, oil: 0, daal: 2 } }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| createRationDesk(saved) | a saved desk, or nothing | a desk with stock at 0 when the save has none | R11, R15 |
| addStock(item, quantity) | one item name, a whole quantity | { ok: true } or { ok: false, error } | R12, R15 |
| correctStock(item, quantity) | one item name, a whole new total | { ok: true } or { ok: false, error } | R15, R16 |
| getStock() | nothing | the amount of all five items | R11 |
| getLowStockItems() | nothing | the items at or below their limit | R14 |
| packageFor(members) | a member count from 1 to 20 | the five amounts for Small or Large | R13 |
| getData() | nothing | the desk data with a copy of the stock | saves R11 to R16 |

Notes:
- `packageFor` is a new exported helper and `correctStock` is a new desk action; both are added to the names in AGENTS.md section 10. Existing names do not change.
- The five low limits stay inside lib: flour 5, rice 5, sugar 5, oil 10, daal 5.
- `getLowStockItems` walks the fixed item order; tests compare the items as a set.
- A refused add or correction returns a clear error and changes nothing.

## 5. Screens
The stock screen has three parts:
- A form with one dropdown of the five items, a whole quantity, and an Add stock button.
- A table with each item, its amount and its unit (kg, or litres for oil). Each row has a small correction box and a Save total button.
- A low-stock warning that names every low item, and a panel that shows the Small and Large package with all five amounts.

One message shows a refusal or a save result. The screen loads the whole desk from the browser and saves the whole desk after each change, so families are never lost. A link on the home page opens this screen.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk has 0 of every item | R11-a | tests/02-stock.test.ts |
| R11-b: adding flour leaves the other four at 0 | R11-b | tests/02-stock.test.ts |
| R12-a: 1 kg is accepted | R12-a | tests/02-stock.test.ts |
| R12-b: 0 kg is refused | R12-b | tests/02-stock.test.ts |
| R12-c: -1 kg is refused | R12-c | tests/02-stock.test.ts |
| R12-d: 1.5 kg is refused | R12-d | tests/02-stock.test.ts |
| R12-e: 5 kg rice plus 7 kg rice makes 12 kg | R12-e | tests/02-stock.test.ts |
| R12-f: an unknown item is refused | R12-f | tests/02-stock.test.ts |
| R13-a: 1 member gets Small | R13-a | tests/02-stock.test.ts |
| R13-b: 3 members get Small | R13-b | tests/02-stock.test.ts |
| R13-c: 4 members get Small | R13-c | tests/02-stock.test.ts |
| R13-d: 5 members get Large | R13-d | tests/02-stock.test.ts |
| R13-e: 20 members get Large | R13-e | tests/02-stock.test.ts |
| R13-f: a 6-member review family gets Large | R13-f | tests/02-stock.test.ts |
| R14-a: flour at 4 kg is low | R14-a | tests/02-stock.test.ts |
| R14-b: flour at 5 kg is low | R14-b | tests/02-stock.test.ts |
| R14-c: flour at 6 kg is not low | R14-c | tests/02-stock.test.ts |
| R14-d: oil at 9 litres is low | R14-d | tests/02-stock.test.ts |
| R14-e: oil at 10 litres is low | R14-e | tests/02-stock.test.ts |
| R14-f: oil at 11 litres is not low | R14-f | tests/02-stock.test.ts |
| R14-g: rice, sugar and daal at 5 kg are low | R14-g | tests/02-stock.test.ts |
| R14-h: a new desk has all five low | R14-h | tests/02-stock.test.ts |
| R14-i: flour 5 kg plus 1 kg clears the warning | R14-i | tests/02-stock.test.ts |
| R15-a: a correction to -1 keeps flour at 0 | R15-a | tests/02-stock.test.ts |
| R15-b: adding -20 keeps flour at 4 kg | R15-b | tests/02-stock.test.ts |
| R15-c: adding 1 kg to 0 never goes below 0 | R15-c | tests/02-stock.test.ts |
| R16-a: correcting 12 kg to 40 kg gives 40 kg | R16-a | tests/02-stock.test.ts |
| R16-b: correcting 12 kg to 0 shows low | R16-b | tests/02-stock.test.ts |
| R16-c: correcting to -1 is refused | R16-c | tests/02-stock.test.ts |
| R16-d: correcting to 1.5 is refused | R16-d | tests/02-stock.test.ts |
| R16-e: correcting an unknown item is refused | R16-e | tests/02-stock.test.ts |
| R16-f: correcting 5 kg to 6 kg clears the warning | R16-f | tests/02-stock.test.ts |
| R16-g: correcting flour leaves rice alone | R16-g | tests/02-stock.test.ts |

## 7. Risks
- R13 and R16 need two names that are not in the lead's contract today (`packageFor`, `correctStock`). They are new, not renamed; record them in AGENTS.md section 10.
- R13 is tested now through `packageFor`. The later hand-out feature must use the same helper, or the package amounts can drift.
- An older save has no stock. Default every missing amount to 0 and test opening such a save.
- The stock screen must save the whole desk, not only stock; otherwise families disappear. Test by saving a family, then adding stock and refreshing.
- The browser can send a blank or fractional quantity. The page turns a blank box into "not a number" and lib refuses it, so the rule is checked in one place.
- Low-list order is not a rule. The implementation uses the fixed item order; tests check the set of items.

## Change 1: new look (R29)

The Stock screen gets the shared menu and style (see the 01 Families plan). The Home low-stock number comes from `homeSummary`, using the existing low-stock limits.

| Test name | Test file |
|---|---|
| R29-a | tests/02-stock.test.ts |
| R29-b | tests/02-stock.test.ts |
| R29-c | tests/02-stock.test.ts |
