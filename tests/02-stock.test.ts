import { describe, expect, it } from "vitest";
import * as rules from "@/lib/ration-desk";
import type { Item, RationDesk, Result } from "@/lib/ration-desk";

const { createRationDesk, ITEMS } = rules;

type PackageFn = (members: number) => Record<Item, number>;
type CorrectFn = (item: string, total: number) => Result;

const packageFor = (members: number): Record<Item, number> => {
  const fn = (rules as unknown as { packageFor?: PackageFn }).packageFor;
  if (!fn) throw new Error("packageFor is not built yet");
  return fn(members);
};

const correctStock = (desk: RationDesk, item: string, total: number): Result => {
  const fn = (desk as unknown as { correctStock?: CorrectFn }).correctStock;
  if (!fn) throw new Error("correctStock is not built yet");
  return fn.call(desk, item, total);
};

const newDesk = (): RationDesk => createRationDesk();

const expectRefused = (result: Result) => {
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
};

const fillSafe = (desk: RationDesk, keep: Item[]) => {
  for (const item of ITEMS) {
    if (!keep.includes(item)) expect(desk.addStock(item, 100).ok).toBe(true);
  }
};

const expectLow = (desk: RationDesk, expected: Item[]) => {
  expect([...desk.getLowStockItems()].sort()).toEqual([...expected].sort());
};

const small = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const large = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

describe("02 Stock", () => {
  describe("R11 stock items", () => {
    it("R11-a: a new desk has 0 of every item", () => {
      expect(newDesk().getStock()).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R11-b: adding flour leaves the other four at 0", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expect(desk.getStock()).toEqual({
        flour: 12,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });
  });

  describe("R12 adding stock", () => {
    it("R12-a: 1 kg is accepted", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 1).ok).toBe(true);
      expect(desk.getStock().flour).toBe(1);
    });

    it("R12-b: 0 kg is refused", () => {
      const desk = newDesk();
      expectRefused(desk.addStock("flour", 0));
      expect(desk.getStock().flour).toBe(0);
    });

    it("R12-c: -1 kg is refused", () => {
      const desk = newDesk();
      expectRefused(desk.addStock("flour", -1));
      expect(desk.getStock().flour).toBe(0);
    });

    it("R12-d: 1.5 kg is refused", () => {
      const desk = newDesk();
      expectRefused(desk.addStock("flour", 1.5));
      expect(desk.getStock().flour).toBe(0);
    });

    it("R12-e: 5 kg rice plus 7 kg rice makes 12 kg", () => {
      const desk = newDesk();
      expect(desk.addStock("rice", 5).ok).toBe(true);
      expect(desk.addStock("rice", 7).ok).toBe(true);
      expect(desk.getStock().rice).toBe(12);
    });

    it("R12-f: an unknown item is refused", () => {
      const desk = newDesk();
      const before = desk.getStock();
      expectRefused(desk.addStock("wheat", 10));
      expect(desk.getStock()).toEqual(before);
    });
  });

  describe("R13 packages", () => {
    it("R13-a: 1 member gets Small", () => {
      expect(packageFor(1)).toEqual(small);
    });

    it("R13-b: 3 members get Small", () => {
      expect(packageFor(3)).toEqual(small);
    });

    it("R13-c: 4 members get Small", () => {
      expect(packageFor(4)).toEqual(small);
    });

    it("R13-d: 5 members get Large", () => {
      expect(packageFor(5)).toEqual(large);
    });

    it("R13-e: 20 members get Large", () => {
      expect(packageFor(20)).toEqual(large);
    });

    it("R13-f: a 6-member review family gets Large", () => {
      expect(packageFor(6)).toEqual(large);
    });
  });

  describe("R14 low-stock warning", () => {
    it("R14-a: flour at 4 kg is low", () => {
      const desk = newDesk();
      fillSafe(desk, ["flour"]);
      expect(desk.addStock("flour", 4).ok).toBe(true);
      expectLow(desk, ["flour"]);
    });

    it("R14-b: flour at 5 kg is low", () => {
      const desk = newDesk();
      fillSafe(desk, ["flour"]);
      expect(desk.addStock("flour", 5).ok).toBe(true);
      expectLow(desk, ["flour"]);
    });

    it("R14-c: flour at 6 kg is not low", () => {
      const desk = newDesk();
      fillSafe(desk, ["flour"]);
      expect(desk.addStock("flour", 6).ok).toBe(true);
      expectLow(desk, []);
    });

    it("R14-d: oil at 9 litres is low", () => {
      const desk = newDesk();
      fillSafe(desk, ["oil"]);
      expect(desk.addStock("oil", 9).ok).toBe(true);
      expectLow(desk, ["oil"]);
    });

    it("R14-e: oil at 10 litres is low", () => {
      const desk = newDesk();
      fillSafe(desk, ["oil"]);
      expect(desk.addStock("oil", 10).ok).toBe(true);
      expectLow(desk, ["oil"]);
    });

    it("R14-f: oil at 11 litres is not low", () => {
      const desk = newDesk();
      fillSafe(desk, ["oil"]);
      expect(desk.addStock("oil", 11).ok).toBe(true);
      expectLow(desk, []);
    });

    it("R14-g: rice, sugar and daal at 5 kg are low", () => {
      const desk = newDesk();
      fillSafe(desk, ["rice", "sugar", "daal"]);
      expect(desk.addStock("rice", 5).ok).toBe(true);
      expect(desk.addStock("sugar", 5).ok).toBe(true);
      expect(desk.addStock("daal", 5).ok).toBe(true);
      expectLow(desk, ["rice", "sugar", "daal"]);
    });

    it("R14-h: a new desk has all five low", () => {
      expectLow(newDesk(), ["flour", "rice", "sugar", "oil", "daal"]);
    });

    it("R14-i: flour 5 kg plus 1 kg clears the warning", () => {
      const desk = newDesk();
      fillSafe(desk, ["flour"]);
      expect(desk.addStock("flour", 5).ok).toBe(true);
      expectLow(desk, ["flour"]);
      expect(desk.addStock("flour", 1).ok).toBe(true);
      expectLow(desk, []);
    });
  });

  describe("R15 never below 0", () => {
    it("R15-a: a correction to -1 keeps flour at 0", () => {
      const desk = newDesk();
      expectRefused(correctStock(desk, "flour", -1));
      expect(desk.getStock().flour).toBe(0);
    });

    it("R15-b: adding -20 keeps flour at 4 kg", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 4).ok).toBe(true);
      expectRefused(desk.addStock("flour", -20));
      expect(desk.getStock().flour).toBe(4);
    });

    it("R15-c: adding 1 kg to 0 never goes below 0", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 1).ok).toBe(true);
      expect(desk.getStock().flour).toBe(1);
    });
  });

  describe("R16 correcting a total", () => {
    it("R16-a: correcting 12 kg to 40 kg gives 40 kg", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expect(correctStock(desk, "flour", 40).ok).toBe(true);
      expect(desk.getStock().flour).toBe(40);
    });

    it("R16-b: correcting 12 kg to 0 shows low", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expect(correctStock(desk, "flour", 0).ok).toBe(true);
      expect(desk.getStock().flour).toBe(0);
      expect(desk.getLowStockItems()).toContain("flour");
    });

    it("R16-c: correcting to -1 is refused", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expectRefused(correctStock(desk, "flour", -1));
      expect(desk.getStock().flour).toBe(12);
    });

    it("R16-d: correcting to 1.5 is refused", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expectRefused(correctStock(desk, "flour", 1.5));
      expect(desk.getStock().flour).toBe(12);
    });

    it("R16-e: correcting an unknown item is refused", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      const before = desk.getStock();
      expectRefused(correctStock(desk, "wheat", 10));
      expect(desk.getStock()).toEqual(before);
    });

    it("R16-f: correcting 5 kg to 6 kg clears the warning", () => {
      const desk = newDesk();
      fillSafe(desk, ["flour"]);
      expect(desk.addStock("flour", 5).ok).toBe(true);
      expectLow(desk, ["flour"]);
      expect(correctStock(desk, "flour", 6).ok).toBe(true);
      expectLow(desk, []);
    });

    it("R16-g: correcting flour leaves rice alone", () => {
      const desk = newDesk();
      expect(desk.addStock("flour", 12).ok).toBe(true);
      expect(desk.addStock("rice", 7).ok).toBe(true);
      expect(correctStock(desk, "flour", 40).ok).toBe(true);
      expect(desk.getStock().flour).toBe(40);
      expect(desk.getStock().rice).toBe(7);
    });
  });
});

describe("Change 1: low items on Home", () => {
  const lowOnHome = (desk: RationDesk): Item[] => rules.homeSummary(desk, "2026-12-14").lowStockItems;
  const deskWithStock = (stock: Record<Item, number>): RationDesk => {
    const desk = createRationDesk();
    for (const item of ITEMS) expect(desk.correctStock(item, stock[item]).ok).toBe(true);
    return desk;
  };

  it("R29-a: a new desk shows all five items as low", () => {
    expect(lowOnHome(createRationDesk())).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R29-b: no item is low when all are just above their limits", () => {
    expect(lowOnHome(deskWithStock({ flour: 6, rice: 6, sugar: 6, oil: 11, daal: 6 }))).toEqual([]);
  });

  it("R29-c: flour at its limit is the only low item", () => {
    expect(lowOnHome(deskWithStock({ flour: 5, rice: 100, sugar: 100, oil: 100, daal: 100 }))).toEqual(["flour"]);
  });
});
