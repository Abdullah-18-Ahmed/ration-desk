# Spec: Stock

- Feature: 02 Stock
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk keeps five items for the families it serves. Without a clear count, volunteers do not know what is in the store or when to buy more. This feature keeps the amounts correct and warns early when an item is running low.

## 2. User stories
- As a volunteer, I want to see how much of each item is in stock, so that I know what we can give.
- As a volunteer, I want to add stock when a delivery arrives, so that the amounts stay correct.
- As a volunteer, I want to fix a wrong stock amount, so that the count can be trusted.
- As a volunteer, I want a warning that names every low item, so that we can buy more before it runs out.
- As the lead, I want stock never to go below zero, so that the numbers cannot be invented.

## 3. Rules
- R11: The desk keeps stock for five items: flour in kg, rice in kg, sugar in kg, oil in litres, and daal in kg. A new desk starts with 0 of each item.
- R12: A volunteer adds stock when it arrives. They choose one item from the five and a whole quantity above 0; that quantity is added to the amount already there. A quantity of 0, a negative quantity, a fraction, or an item that is not on the list is refused, and the amounts do not change.
- R13: A family's ration package depends on its size only:
  - Small, for 1 to 4 members: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
  - Large, for 5 to 20 members: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
  - The family's status (eligible, review, not eligible) does not change the package; who receives ration is decided when ration is handed out.
- R14: An item is shown as running low when its stock is at or below: flour 5 kg, rice 5 kg, sugar 5 kg, oil 10 litres, daal 5 kg. A stock of 0 gets the same low warning. The warning names every item that is low.
- R15: Stock never goes below 0. Any change that would make an item negative is refused, and that item's amount stays the same.
- R16 (from the client meeting): A volunteer can correct a wrong stock amount by setting an item's total to a whole number from 0 upward. A total below 0, a fraction, or an item that is not on the list is refused, and the amount stays the same. The low-stock warning uses the corrected amount. No history of stock changes is kept.

- R29 (Change 1): The Home screen shows how many items are running low and names them, using the limits in R14. When no item is low it says so.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the stock is checked, then flour, rice, sugar, oil and daal are each 0.
- R11-b: Given a new desk with 0 of every item, when 12 kg of flour is added, then flour is 12 kg and rice, sugar, oil and daal are still 0.
- R12-a: Given flour stock is 0, when 1 kg of flour is added, then flour is 1 kg.
- R12-b: Given flour stock is 0, when a quantity of 0 is added, then it is refused and flour stays 0.
- R12-c: Given flour stock is 0, when a quantity of -1 is added, then it is refused and flour stays 0.
- R12-d: Given flour stock is 0, when a quantity of 1.5 is added, then it is refused and flour stays 0.
- R12-e: Given rice stock is 5 kg, when 7 kg of rice is added, then rice is 12 kg.
- R12-f: Given the stock amounts, when stock is added for an item named wheat, then it is refused and every amount stays the same.
- R13-a: Given a family with 1 member, when its package is chosen, then it is Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R13-b: Given a family with 3 members, when its package is chosen, then it is Small with the same five amounts.
- R13-c: Given a family with 4 members, when its package is chosen, then it is Small with the same five amounts.
- R13-d: Given a family with 5 members, when its package is chosen, then it is Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R13-e: Given a family with 20 members, when its package is chosen, then it is Large with the same five amounts.
- R13-f: Given a family with 6 members and status review, when its package is chosen, then it is Large with the same five amounts.
- R14-a: Given flour stock is 4 kg, when the stock is checked, then flour is named as running low.
- R14-b: Given flour stock is 5 kg, when the stock is checked, then flour is named as running low.
- R14-c: Given flour stock is 6 kg, when the stock is checked, then flour is not named as running low.
- R14-d: Given oil stock is 9 litres, when the stock is checked, then oil is named as running low.
- R14-e: Given oil stock is 10 litres, when the stock is checked, then oil is named as running low.
- R14-f: Given oil stock is 11 litres, when the stock is checked, then oil is not named as running low.
- R14-g: Given rice 5 kg, sugar 5 kg and daal 5 kg, when the stock is checked, then rice, sugar and daal are all named as running low.
- R14-h: Given a new desk with 0 of every item, when the stock is checked, then all five items are named as running low.
- R14-i: Given flour stock is 5 kg and is named as running low, when 1 kg of flour is added, then flour is 6 kg and is no longer named as running low.
- R15-a: Given flour stock is 0, when a correction of -1 is refused, then flour is still 0.
- R15-b: Given flour stock is 4 kg, when an addition of -20 is refused, then flour is still 4 kg.
- R15-c: Given flour stock is 0, when 1 kg is added, then flour is 1 kg and never below 0.
- R16-a: Given flour stock is 12 kg, when it is corrected to 40, then flour is 40 kg.
- R16-b: Given flour stock is 12 kg, when it is corrected to 0, then flour is 0 kg and is named as running low.
- R16-c: Given flour stock is 12 kg, when it is corrected to -1, then it is refused and flour stays 12 kg.
- R16-d: Given flour stock is 12 kg, when it is corrected to 1.5, then it is refused and flour stays 12 kg.
- R16-e: Given a stock amount, when an item named wheat is corrected to 10, then it is refused and every amount stays the same.
- R16-f: Given flour stock is 5 kg and is named as running low, when it is corrected to 6, then flour is 6 kg and is no longer named as running low.
- R16-g: Given flour stock is 12 kg and rice stock is 7 kg, when flour is corrected to 40, then flour is 40 kg and rice stays 7 kg.

- R29-a: Given a new desk, when the Home numbers are worked out, then the low items are flour, rice, sugar, oil and daal.
- R29-b: Given stock is flour 6, rice 6, sugar 6, oil 11 and daal 6 (all just above the limits), when the Home numbers are worked out, then no item is low.
- R29-c: Given stock is flour 5 (at the limit), rice 100, sugar 100, oil 100 and daal 100, when the Home numbers are worked out, then the only low item is flour.

## 5. Edge cases
- Stock starts at 0, so all five items are low on a new desk until stock is added.
- An item at 0 is low, not out of stock with a different message.
- A very large quantity, for example 999,999 kg, is accepted.
- Item names must be exact; `Flour`, `wheat` and a blank item are refused.
- A quantity that is blank, not a number, or not whole is refused.
- Two deliveries add up: 5 kg of rice then 7 kg of rice makes 12 kg.
- A correction may set an item to the same amount it already has.
- A correction changes only the chosen item.
- A very large corrected total, for example 999,999 kg, is accepted.
- A review or not eligible family still has a package based on its size; whether it receives ration is decided later.
- Oil is measured in whole litres; flour, rice, sugar and daal in whole kg.

## 6. Not included
- Handing out ration and any stock going down, except the package sizes in R13 and the never-below-zero rule in R15. This comes with Feature 3.
- A history or record of stock additions and corrections; only the current amount is kept.
- Dates, batches, expiry dates and supplier records.
- Reports of stock used; that is Feature 4.
- Stock kept separately per area or per volunteer.
- Notifications, purchase orders, SMS or WhatsApp messages.
- Changing the five items or the low-stock amounts.
- User accounts, login or supervisor roles.
- Editing or deleting families; that is Feature 1.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What are the low-stock levels and units? | Flour 5 kg, rice 5 kg, sugar 5 kg, oil 10 litres, daal 5 kg. |
| Is an item low at exactly the limit? | Yes, at or below. 5 kg of flour is low; 6 kg is not. |
| What is shown when an item reaches 0? | The same low-stock warning. |
| Are all five items low on a new desk? | Yes, because stock starts at 0. |
| Can a volunteer fix a wrong stock amount? | Yes. They set the item's total to a whole number from 0 up. A total below 0 is refused, and the low warning uses the new amount. No history is kept. |
| Does a family's status change its package? | No. Size alone decides: 1 to 4 members is Small, 5 to 20 is Large. Who receives ration is decided when it is handed out. |

## 8. Change log
- v1 (2026-12-13): first version, with the client meeting answers.
- v2 (2026-12-14): Change 1, new look.
