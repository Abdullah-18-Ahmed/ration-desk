import { describe, expect, it } from "vitest";
import HomeScreen from "@/app/page";
import FamiliesScreen from "@/app/families/page";
import StockScreen from "@/app/stock/page";
import { homeSummary } from "@/lib/ration-desk";
import { currentLabels, draw, menuLinks } from "./menu-links";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput, RationDesk, Result, Status } from "@/lib/ration-desk";

const valid = (overrides: Partial<FamilyInput> = {}): FamilyInput => ({
  name: "Fatima Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 10,
  income: 40000,
  ...overrides,
});

const attempt = (overrides: Partial<FamilyInput> = {}) => {
  const desk = createRationDesk();
  return { desk, result: desk.registerFamily(valid(overrides)) };
};

const savedCount = (desk: RationDesk): number => {
  const data = desk.getData() as { families?: unknown[] };
  return Array.isArray(data.families) ? data.families.length : 0;
};

const expectAccepted = (result: Result<{ status: Status }>, status?: Status) => {
  expect(result.ok).toBe(true);
  if (result.ok && status !== undefined) expect(result.status).toBe(status);
};

const expectRefused = (result: Result<{ status: Status }>, pattern?: RegExp) => {
  expect(result.ok).toBe(false);
  if (!result.ok && pattern) expect(result.error).toMatch(pattern);
};

describe("01 Families", () => {
  describe("R1 head name", () => {
    it("R1-a: accepts a valid family and saves it as eligible", () => {
      const { desk, result } = attempt();
      expectAccepted(result, "eligible");
      expect(desk.getFamily("42101-1234567-1")).toMatchObject({
        name: "Fatima Bibi",
        status: "eligible",
      });
    });

    it("R1-b: rejects an empty head name and saves nothing", () => {
      const { desk, result } = attempt({ name: "" });
      expectRefused(result, /name/i);
      expect(savedCount(desk)).toBe(0);
    });

    it("R1-c: rejects a head name that is only spaces", () => {
      const { result } = attempt({ name: "   " });
      expectRefused(result);
    });

    it("R1-d: trims spaces around the head name", () => {
      const { desk, result } = attempt({ name: "  Ali Raza  " });
      expectAccepted(result);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ali Raza");
    });
  });

  describe("R2 CNIC shape", () => {
    it("R2-a: accepts a 5-7-1 CNIC", () => {
      const { result } = attempt();
      expectAccepted(result);
    });

    it("R2-b: rejects a 4-digit first CNIC part", () => {
      const { result } = attempt({ cnic: "4210-1234567-1" });
      expectRefused(result);
    });

    it("R2-c: rejects a 6-digit first CNIC part", () => {
      const { result } = attempt({ cnic: "421011-1234567-1" });
      expectRefused(result);
    });

    it("R2-d: rejects a 6-digit middle CNIC part", () => {
      const { result } = attempt({ cnic: "42101-123456-1" });
      expectRefused(result);
    });

    it("R2-e: rejects an 8-digit middle CNIC part", () => {
      const { result } = attempt({ cnic: "42101-12345678-1" });
      expectRefused(result);
    });

    it("R2-f: rejects a CNIC with no last part", () => {
      const { result } = attempt({ cnic: "42101-1234567" });
      expectRefused(result);
    });

    it("R2-g: rejects a 2-digit last CNIC part", () => {
      const { result } = attempt({ cnic: "42101-1234567-12" });
      expectRefused(result);
    });

    it("R2-h: rejects slashes instead of dashes", () => {
      const { result } = attempt({ cnic: "42101/1234567/1" });
      expectRefused(result);
    });

    it("R2-i: rejects an already masked CNIC as input", () => {
      const { result } = attempt({ cnic: "42101-*******-1" });
      expectRefused(result);
    });
  });

  describe("R3 phone", () => {
    it("R3-a: accepts an 11-digit phone starting 03", () => {
      const { result } = attempt();
      expectAccepted(result);
    });

    it("R3-b: rejects a 10-digit phone", () => {
      const { result } = attempt({ phone: "0300123456" });
      expectRefused(result);
    });

    it("R3-c: rejects a 12-digit phone", () => {
      const { result } = attempt({ phone: "030012345678" });
      expectRefused(result);
    });

    it("R3-d: rejects a phone not starting 03", () => {
      const { result } = attempt({ phone: "04001234567" });
      expectRefused(result);
    });

    it("R3-e: rejects a phone with a dash", () => {
      const { result } = attempt({ phone: "0300-1234567" });
      expectRefused(result);
    });
  });

  describe("R4 area", () => {
    it("R4-a: accepts Naya Nazimabad", () => {
      const { result } = attempt({ area: "Naya Nazimabad" });
      expectAccepted(result);
    });

    it("R4-b: trims spaces around the area", () => {
      const { desk, result } = attempt({ area: "  Orangi  " });
      expectAccepted(result);
      expect(desk.getFamily("42101-1234567-1")?.area).toBe("Orangi");
    });

    it("R4-c: rejects a lowercase area", () => {
      const { result } = attempt({ area: "orangi" });
      expectRefused(result);
    });

    it("R4-d: rejects an area not in the list", () => {
      const { result } = attempt({ area: "Nazimabad" });
      expectRefused(result);
    });

    it("R4-e: rejects a double space inside the area", () => {
      const { result } = attempt({ area: "Naya  Nazimabad" });
      expectRefused(result);
    });
  });

  describe("R5 members", () => {
    it("R5-a: accepts 20 members", () => {
      const { result } = attempt({ members: 20 });
      expectAccepted(result);
    });

    it("R5-b: rejects 21 members", () => {
      const { result } = attempt({ members: 21 });
      expectRefused(result);
    });

    it("R5-c: accepts 1 member", () => {
      const { result } = attempt({ members: 1 });
      expectAccepted(result);
    });

    it("R5-d: rejects 0 members", () => {
      const { result } = attempt({ members: 0 });
      expectRefused(result);
    });

    it("R5-e: rejects 3.5 members", () => {
      const { result } = attempt({ members: 3.5 });
      expectRefused(result);
    });
  });

  describe("R6 income", () => {
    it("R6-a: accepts income 0 as eligible", () => {
      const { result } = attempt({ income: 0 });
      expectAccepted(result, "eligible");
    });

    it("R6-b: accepts income Rs 25,000", () => {
      const { result } = attempt({ income: 25000 });
      expectAccepted(result);
    });

    it("R6-c: rejects a negative income", () => {
      const { result } = attempt({ income: -1 });
      expectRefused(result);
    });

    it("R6-d: rejects a fractional income", () => {
      const { result } = attempt({ income: 1500.5 });
      expectRefused(result);
    });
  });

  describe("R7 duplicate CNIC", () => {
    it("R7-a: rejects a duplicate CNIC and keeps the first family", () => {
      const desk = createRationDesk();
      expectAccepted(desk.registerFamily(valid()));
      expectRefused(
        desk.registerFamily(valid({ name: "Bilal Khan" })),
        /duplicate|cnic|already|registered/i,
      );
      expect(desk.getFamily("42101-1234567-1")).toMatchObject({ name: "Fatima Bibi" });
      expect(savedCount(desk)).toBe(1);
    });
  });

  describe("R8 status from income per person", () => {
    it("R8-a: marks Rs 8,000 per person eligible", () => {
      const { result } = attempt({ income: 80000 });
      expectAccepted(result, "eligible");
    });

    it("R8-b: marks Rs 7,999.9 per person eligible", () => {
      const { result } = attempt({ income: 79999 });
      expectAccepted(result, "eligible");
    });

    it("R8-c: rounds Rs 8,000.1 down to eligible", () => {
      const { result } = attempt({ income: 80001 });
      expectAccepted(result, "eligible");
    });

    it("R8-d: rounds Rs 8,000.9 down to eligible", () => {
      const { result } = attempt({ income: 80009 });
      expectAccepted(result, "eligible");
    });

    it("R8-e: marks Rs 8,001 per person review", () => {
      const { result } = attempt({ income: 80010 });
      expectAccepted(result, "review");
    });

    it("R8-f: marks Rs 12,000 per person review", () => {
      const { result } = attempt({ income: 120000 });
      expectAccepted(result, "review");
    });

    it("R8-g: marks Rs 11,999.9 per person review", () => {
      const { result } = attempt({ income: 119999 });
      expectAccepted(result, "review");
    });

    it("R8-h: rounds Rs 12,000.1 down to review", () => {
      const { result } = attempt({ income: 120001 });
      expectAccepted(result, "review");
    });

    it("R8-i: rounds Rs 12,000.9 down to review", () => {
      const { result } = attempt({ income: 120009 });
      expectAccepted(result, "review");
    });

    it("R8-j: marks Rs 12,001 per person not eligible", () => {
      const { result } = attempt({ income: 120010 });
      expectAccepted(result, "not_eligible");
    });

    it("R8-k: rounds Rs 8,000.2 down to eligible with 5 members", () => {
      const { result } = attempt({ income: 40001, members: 5 });
      expectAccepted(result, "eligible");
    });
  });

  describe("R9 masked CNIC", () => {
    it("R9-a: shows 42101-*******-1 for a saved family", () => {
      const { desk } = attempt();
      const family = desk.getFamily("42101-1234567-1");
      expect(family).toBeDefined();
      const masked = maskCnic(family!.cnic);
      expect(masked).toBe("42101-*******-1");
      expect(masked).not.toContain("1234567");
    });

    it("R9-b: shows 35202-*******-9 for a saved family", () => {
      const { desk } = attempt({ cnic: "35202-7654321-9" });
      const family = desk.getFamily("35202-7654321-9");
      expect(family).toBeDefined();
      expect(maskCnic(family!.cnic)).toBe("35202-*******-9");
    });
  });

  describe("R10 save nothing and one clear message", () => {
    it("R10-a: saves nothing on an empty name", () => {
      const { desk, result } = attempt({ name: "" });
      expectRefused(result, /name/i);
      expect(savedCount(desk)).toBe(0);
    });

    it("R10-b: saves nothing on a duplicate CNIC", () => {
      const desk = createRationDesk();
      expectAccepted(desk.registerFamily(valid()));
      expectRefused(
        desk.registerFamily(valid({ name: "Bilal Khan" })),
        /duplicate|cnic|already|registered/i,
      );
      expect(savedCount(desk)).toBe(1);
    });

    it("R10-c: reports the name before a bad CNIC", () => {
      const { desk, result } = attempt({ name: "", cnic: "4210-1234567-1" });
      expectRefused(result, /name/i);
      expect(savedCount(desk)).toBe(0);
    });

    it("R10-d: saves once after a corrected retry", () => {
      const desk = createRationDesk();
      expectRefused(desk.registerFamily(valid({ phone: "0300123456" })));
      expectAccepted(desk.registerFamily(valid()));
      expect(savedCount(desk)).toBe(1);
    });

    it("R10-e: reports the area before 21 members", () => {
      const { desk, result } = attempt({ area: "", members: 21 });
      expectRefused(result, /area/i);
      expect(savedCount(desk)).toBe(0);
    });
  });
});

describe("Change 1: menu and Home", () => {
  const TODAY = "2026-12-14";
  const register = (desk: RationDesk, overrides: Partial<FamilyInput> = {}) =>
    desk.registerFamily(valid(overrides));

  it("R27-a: the Families screen has the five menu links in order", () => {
    expect(menuLinks(draw(FamiliesScreen)).map((link) => link.label)).toEqual([
      "Home",
      "Families",
      "Stock",
      "Distribution",
      "Report",
    ]);
  });

  it("R27-b: the Stock screen marks only Stock as current", () => {
    expect(currentLabels(draw(StockScreen))).toEqual(["Stock"]);
  });

  it("R27-c: the Home screen has a card for each of the other four screens", () => {
    const links = draw(HomeScreen).match(/<a [^>]*>/g) ?? [];
    const cards = links
      .filter((tag) => /class="card[ "]/.test(tag))
      .map((tag) => tag.match(/href="([^"]*)"/)?.[1]);

    expect(cards).toEqual(["/families", "/stock", "/distribution", "/report"]);
  });

  it("R28-a: a new desk has 0 families registered", () => {
    expect(homeSummary(createRationDesk(), TODAY).familiesRegistered).toBe(0);
  });

  it("R28-b: eligible, review and not-eligible families all count", () => {
    const desk = createRationDesk();
    register(desk);
    register(desk, { cnic: "42101-2345678-2", income: 80010 });
    register(desk, { cnic: "42101-3456789-3", income: 120010 });

    expect(homeSummary(desk, TODAY).familiesRegistered).toBe(3);
  });

  it("R28-c: a refused registration does not count", () => {
    const desk = createRationDesk();
    register(desk);
    expect(register(desk).ok).toBe(false);

    expect(homeSummary(desk, TODAY).familiesRegistered).toBe(1);
  });
});
