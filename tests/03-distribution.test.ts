import { describe, expect, it } from "vitest";
import { homeSummary } from "@/lib/ration-desk";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { Item, RationDesk, Result } from "@/lib/ration-desk";

const small: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const large: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const FATIMA = "42101-1234567-1";
const AMNA = "42101-2345678-2";
const BILAL = "42101-3456789-3";
const SANA = "42101-4567890-4";
const SMALL_FAMILY = "42101-5678901-5";
const LARGE_FAMILY = "42101-6789012-6";
const R18_FAMILY = "42101-7890123-7";
const R19_FAMILY = "42101-8901234-8";
const R20_SMALL = "42101-9012345-9";
const R20_LARGE = "42101-1122334-4";
const R21_A = "42101-2233445-5";
const R21_B = "42101-3344556-6";
const R21_C = "42101-4455667-7";
const R21_D = "42101-5566778-8";
const R21_E1 = "42101-6677889-9";
const R21_E2 = "42101-7788990-1";
const UNKNOWN = "42101-9999999-9";

const stockOf = (
  flour: number,
  rice: number,
  sugar: number,
  oil: number,
  daal: number,
): Record<Item, number> => ({ flour, rice, sugar, oil, daal });

const newDesk = (): RationDesk => createRationDesk();

const register = (
  desk: RationDesk,
  cnic: string,
  members = 10,
  income = 40000,
  name = "Test Family",
): void => {
  const result = desk.registerFamily({
    name,
    cnic,
    phone: "03001234567",
    area: "Orangi",
    members,
    income,
  });
  expect(result.ok).toBe(true);
};

const setStock = (desk: RationDesk, amounts: Record<Item, number>): void => {
  for (const item of ITEMS) {
    expect(desk.correctStock(item, amounts[item]).ok).toBe(true);
  }
};

const fillStock = (desk: RationDesk): void => {
  setStock(desk, stockOf(100, 100, 100, 100, 100));
};

const accepted = <T>(result: Result<T>) => {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.error);
  return result;
};

const refused = <T>(result: Result<T>) => {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("Expected the ration to be refused");
  expect(result.error.trim().length).toBeGreaterThan(0);
  return result;
};

const expectNoSlip = (result: unknown): void => {
  expect((result as { slip?: string }).slip).toBeUndefined();
};

describe("03 Distribution", () => {
  describe("R16 only eligible families get ration", () => {
    it("R16-a: an eligible family gets the Large package", () => {
      const desk = newDesk();
      register(desk, FATIMA, 10, 40000, "Fatima Bibi");
      setStock(desk, stockOf(60, 30, 10, 10, 10));

      const result = accepted(desk.distribute(FATIMA, "2026-12-05"));

      expect(result.package).toEqual(large);
    });

    it("R16-b: a review family is refused and nothing changes", () => {
      const desk = newDesk();
      register(desk, AMNA, 10, 80010, "Amna Bibi");
      fillStock(desk);
      const before = desk.getStock();

      const result = refused(desk.distribute(AMNA, "2026-12-05"));

      expect(result.error).toMatch(/review/i);
      expect(desk.getStock()).toEqual(before);
      expectNoSlip(result);
    });

    it("R16-c: a not-eligible family is refused and nothing changes", () => {
      const desk = newDesk();
      register(desk, BILAL, 10, 120010, "Bilal Ahmed");
      fillStock(desk);
      const before = desk.getStock();

      const result = refused(desk.distribute(BILAL, "2026-12-05"));

      expect(result.error).toMatch(/not.eligible/i);
      expect(desk.getStock()).toEqual(before);
      expectNoSlip(result);
    });

    it("R16-d: an eligible family at exactly Rs 8,000 each is accepted", () => {
      const desk = newDesk();
      register(desk, SANA, 10, 80000, "Sana Khan");
      fillStock(desk);

      const result = desk.distribute(SANA, "2026-12-05");

      expect(result.ok).toBe(true);
    });
  });

  describe("R17 registered CNIC", () => {
    it("R17-a: an unregistered CNIC is refused and only the masked CNIC is shown", () => {
      const desk = newDesk();
      fillStock(desk);
      const before = desk.getStock();

      const result = refused(desk.distribute(UNKNOWN, "2026-12-05"));

      expect(result.error).toContain("42101-*******-9");
      expect(result.error).not.toContain(UNKNOWN);
      expect(desk.getStock()).toEqual(before);
      expectNoSlip(result);
    });

    it("R17-b: a registered eligible CNIC is accepted", () => {
      const desk = newDesk();
      register(desk, FATIMA, 10, 40000, "Fatima Bibi");
      fillStock(desk);

      const result = desk.distribute(FATIMA, "2026-12-05");

      expect(result.ok).toBe(true);
    });
  });

  describe("R18 once in 30 days", () => {
    it("R18-a: a family that has never had ration is accepted", () => {
      const desk = newDesk();
      register(desk, R18_FAMILY);
      fillStock(desk);

      const result = desk.distribute(R18_FAMILY, "2026-12-01");

      expect(result.ok).toBe(true);
    });

    it("R18-b: 29 days after the last ration is refused and nothing changes", () => {
      const desk = newDesk();
      register(desk, R18_FAMILY);
      fillStock(desk);
      expect(desk.distribute(R18_FAMILY, "2026-12-01").ok).toBe(true);
      const before = desk.getStock();

      const result = refused(desk.distribute(R18_FAMILY, "2026-12-30"));

      expect(desk.getStock()).toEqual(before);
      expectNoSlip(result);
    });

    it("R18-c: 30 days after the last ration is accepted", () => {
      const desk = newDesk();
      register(desk, R18_FAMILY);
      fillStock(desk);
      expect(desk.distribute(R18_FAMILY, "2026-12-01").ok).toBe(true);

      const result = desk.distribute(R18_FAMILY, "2026-12-31");

      expect(result.ok).toBe(true);
    });

    it("R18-d: 31 days after the last ration is accepted", () => {
      const desk = newDesk();
      register(desk, R18_FAMILY);
      fillStock(desk);
      expect(desk.distribute(R18_FAMILY, "2026-12-01").ok).toBe(true);

      const result = desk.distribute(R18_FAMILY, "2027-01-01");

      expect(result.ok).toBe(true);
    });

    it("R18-e: a refusal on day 29 does not reset the 30 days", () => {
      const desk = newDesk();
      register(desk, R18_FAMILY);
      fillStock(desk);
      expect(desk.distribute(R18_FAMILY, "2026-12-20").ok).toBe(true);
      const before = desk.getStock();
      refused(desk.distribute(R18_FAMILY, "2027-01-18"));
      expect(desk.getStock()).toEqual(before);

      const result = desk.distribute(R18_FAMILY, "2027-01-19");

      expect(result.ok).toBe(true);
    });
  });

  describe("R19 package and enough stock", () => {
    it("R19-a: a Small family with exact stock is accepted", () => {
      const desk = newDesk();
      register(desk, SMALL_FAMILY, 4, 32000);
      setStock(desk, small);

      const result = desk.distribute(SMALL_FAMILY, "2026-12-05");

      expect(result.ok).toBe(true);
    });

    it("R19-b: a Small family with oil 1 is refused and stock stays the same", () => {
      const desk = newDesk();
      register(desk, SMALL_FAMILY, 4, 32000);
      setStock(desk, stockOf(10, 5, 2, 1, 2));

      const result = refused(desk.distribute(SMALL_FAMILY, "2026-12-05"));

      expect(desk.getStock()).toEqual(stockOf(10, 5, 2, 1, 2));
      expectNoSlip(result);
    });

    it("R19-c: a Small family with oil 3 is accepted and leaves 1", () => {
      const desk = newDesk();
      register(desk, SMALL_FAMILY, 4, 32000);
      setStock(desk, stockOf(10, 5, 2, 3, 2));

      const result = desk.distribute(SMALL_FAMILY, "2026-12-05");

      expect(result.ok).toBe(true);
      expect(desk.getStock().oil).toBe(1);
    });

    it("R19-d: a Large family with exact stock is accepted", () => {
      const desk = newDesk();
      register(desk, LARGE_FAMILY, 5, 40000);
      setStock(desk, large);

      const result = desk.distribute(LARGE_FAMILY, "2026-12-05");

      expect(result.ok).toBe(true);
    });

    it("R19-e: a Large family with flour 19 is refused and stock stays the same", () => {
      const desk = newDesk();
      register(desk, LARGE_FAMILY, 5, 40000);
      setStock(desk, stockOf(19, 10, 4, 4, 4));

      const result = refused(desk.distribute(LARGE_FAMILY, "2026-12-05"));

      expect(desk.getStock()).toEqual(stockOf(19, 10, 4, 4, 4));
      expectNoSlip(result);
    });

    it("R19-f: a Large family with sugar 5 is accepted and leaves 1", () => {
      const desk = newDesk();
      register(desk, LARGE_FAMILY, 5, 40000);
      setStock(desk, stockOf(20, 10, 5, 4, 4));

      const result = desk.distribute(LARGE_FAMILY, "2026-12-05");

      expect(result.ok).toBe(true);
      expect(desk.getStock().sugar).toBe(1);
    });

    it("R19-g: a Large family with daal 0 is refused and the other four stay", () => {
      const desk = newDesk();
      register(desk, R19_FAMILY, 5, 40000);
      setStock(desk, stockOf(20, 10, 4, 4, 0));

      const result = refused(desk.distribute(R19_FAMILY, "2026-12-05"));

      expect(desk.getStock()).toEqual(stockOf(20, 10, 4, 4, 0));
      expectNoSlip(result);
    });
  });

  describe("R20 stock goes down", () => {
    it("R20-a: a Small ration cuts stock to 20/10/8/8/8", () => {
      const desk = newDesk();
      register(desk, R20_SMALL, 4, 32000);
      setStock(desk, stockOf(30, 15, 10, 10, 10));

      const result = desk.distribute(R20_SMALL, "2026-12-05");

      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual(stockOf(20, 10, 8, 8, 8));
    });

    it("R20-b: a Large ration cuts stock to 40/20/6/6/6", () => {
      const desk = newDesk();
      register(desk, R20_LARGE, 10, 40000);
      setStock(desk, stockOf(60, 30, 10, 10, 10));

      const result = desk.distribute(R20_LARGE, "2026-12-05");

      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual(stockOf(40, 20, 6, 6, 6));
    });
  });

  describe("R21 slip numbers", () => {
    it("R21-a: the first ration in December gets 2026-12-001", () => {
      const desk = newDesk();
      register(desk, R21_A);
      fillStock(desk);

      const result = accepted(desk.distribute(R21_A, "2026-12-05"));

      expect(result.slip).toBe("2026-12-001");
    });

    it("R21-b: the second ration in December gets 2026-12-002", () => {
      const desk = newDesk();
      register(desk, R21_A);
      register(desk, R21_B);
      fillStock(desk);
      accepted(desk.distribute(R21_A, "2026-12-05"));

      const result = accepted(desk.distribute(R21_B, "2026-12-20"));

      expect(result.slip).toBe("2026-12-002");
    });

    it("R21-c: the first ration in January gets 2027-01-001", () => {
      const desk = newDesk();
      register(desk, R21_A);
      register(desk, R21_B);
      register(desk, R21_C);
      fillStock(desk);
      accepted(desk.distribute(R21_A, "2026-12-05"));
      const december = accepted(desk.distribute(R21_B, "2026-12-20"));
      expect(december.slip).toBe("2026-12-002");

      const result = accepted(desk.distribute(R21_C, "2027-01-05"));

      expect(result.slip).toBe("2027-01-001");
    });

    it("R21-d: a refused attempt uses no slip and the next ration gets 001", () => {
      const desk = newDesk();
      register(desk, R21_D);
      fillStock(desk);
      const failed = refused(desk.distribute(UNKNOWN, "2026-12-05"));
      expectNoSlip(failed);

      const result = accepted(desk.distribute(R21_D, "2026-12-05"));

      expect(result.slip).toBe("2026-12-001");
    });

    it("R21-e: two rations on the same day get 001 and 002", () => {
      const desk = newDesk();
      register(desk, R21_E1);
      register(desk, R21_E2);
      fillStock(desk);

      const first = accepted(desk.distribute(R21_E1, "2026-12-10"));
      const second = accepted(desk.distribute(R21_E2, "2026-12-10"));

      expect(first.slip).toBe("2026-12-001");
      expect(second.slip).toBe("2026-12-002");
    });
  });
});

describe("Change 1: rations today on Home", () => {
  const TODAY = "2026-12-14";
  const deskWithTwoFamilies = (stock: Record<Item, number>): RationDesk => {
    const desk = newDesk();
    register(desk, FATIMA);
    register(desk, SANA);
    for (const item of ITEMS) expect(desk.correctStock(item, stock[item]).ok).toBe(true);
    return desk;
  };
  const plenty = stockOf(100, 100, 100, 100, 100);

  it("R30-a: two families served today count 2", () => {
    const desk = deskWithTwoFamilies(plenty);
    expect(desk.distribute(FATIMA, TODAY).ok).toBe(true);
    expect(desk.distribute(SANA, TODAY).ok).toBe(true);

    expect(homeSummary(desk, TODAY).rationsToday).toBe(2);
  });

  it("R30-b: a ration given yesterday does not count", () => {
    const desk = deskWithTwoFamilies(plenty);
    expect(desk.distribute(FATIMA, "2026-12-13").ok).toBe(true);

    expect(homeSummary(desk, TODAY).rationsToday).toBe(0);
  });

  it("R30-c: a refused attempt does not count", () => {
    const desk = deskWithTwoFamilies(large);
    expect(desk.distribute(FATIMA, TODAY).ok).toBe(true);
    expect(desk.distribute(SANA, TODAY).ok).toBe(false);

    expect(homeSummary(desk, TODAY).rationsToday).toBe(1);
  });
});

describe("Change 2: current status and members", () => {
  const plenty = stockOf(100, 100, 100, 100, 100);
  const deskWith = (cnic: string, income: number): RationDesk => {
    const desk = newDesk();
    register(desk, cnic, 10, income);
    for (const item of ITEMS) expect(desk.correctStock(item, plenty[item]).ok).toBe(true);
    return desk;
  };
  const editMembers = (desk: RationDesk, cnic: string, members: number) => {
    const family = desk.getFamily(cnic)!;
    const { name, phone, area, income } = family;
    expect(desk.editFamily(cnic, { name, phone, area, income, members }).ok).toBe(true);
  };

  it("R35-a: an approved family can get ration", () => {
    const desk = deskWith(AMNA, 80010);
    expect(desk.reviewFamily(AMNA, "approve").ok).toBe(true);
    expect(desk.distribute(AMNA, "2026-12-14").ok).toBe(true);
  });

  it("R35-b: a rejected family is refused and stock stays", () => {
    const desk = deskWith(AMNA, 80010);
    expect(desk.reviewFamily(AMNA, "reject").ok).toBe(true);
    expect(desk.distribute(AMNA, "2026-12-14").ok).toBe(false);
    expect(desk.getStock()).toEqual(plenty);
  });

  it("R35-c: after editing to 4 members the package is Small", () => {
    const desk = deskWith(FATIMA, 4000);
    editMembers(desk, FATIMA, 4);
    const result = desk.distribute(FATIMA, "2026-12-14");
    expect(result.ok && result.package).toEqual(small);
  });

  it("R35-d: an edit does not restart or clear the 30 days", () => {
    const desk = deskWith(FATIMA, 40000);
    expect(desk.distribute(FATIMA, "2026-12-01").ok).toBe(true);
    editMembers(desk, FATIMA, 9);
    expect(desk.distribute(FATIMA, "2026-12-30").ok).toBe(false);
  });
});
