import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRationDesk } from "@/lib/ration-desk";

type FamilyRow = {
  id: number;
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: string;
};

type StockRow = { item: string; quantity: number };

type DistributionRow = {
  id: number;
  slip: string;
  cnic: string;
  given_on: string;
  flour: number;
  rice: number;
  sugar: number;
  oil: number;
  daal: number;
};

type DbMap = {
  rowsToDeskData: (rows: {
    families: FamilyRow[];
    stock: StockRow[];
    distributions: DistributionRow[];
  }) => unknown;
  deskDataToRows: (data: unknown) => {
    families: FamilyRow[];
    stock: StockRow[];
    distributions: DistributionRow[];
  };
  lastSlipByMonth: (rows: DistributionRow[]) => { month: string; last_number: number }[];
  maskFamilyRows: (rows: FamilyRow[]) => FamilyRow[];
};

async function dbMap(): Promise<DbMap> {
  try {
    return (await import("../lib/db-map")) as unknown as DbMap;
  } catch {
    throw new Error("lib/db-map is not built yet");
  }
}

const fatima: FamilyRow = {
  id: 1,
  cnic: "42101-1234567-1",
  name: "Fatima Bibi",
  phone: "03001234567",
  area: "Orangi",
  members: 10,
  income: 40000,
  status: "eligible",
};

const large = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const december: DistributionRow = {
  id: 1,
  slip: "2026-12-001",
  cnic: "42101-1234567-1",
  given_on: "2026-12-20",
  ...large,
};

function schemaSql(): string {
  return readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8").toLowerCase();
}

describe("R32 shared database mapping", () => {
  it("R32-a maps separate rows into one desk", async () => {
    const { rowsToDeskData } = await dbMap();
    const desk = createRationDesk(
      rowsToDeskData({
        families: [fatima],
        stock: [
          { item: "flour", quantity: 40 },
          { item: "rice", quantity: 30 },
          { item: "sugar", quantity: 4 },
          { item: "oil", quantity: 4 },
          { item: "daal", quantity: 4 },
        ],
        distributions: [december],
      }),
    );

    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Fatima Bibi");
    expect(desk.getStock().flour).toBe(40);
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });
});

describe("R36 saved slip counter", () => {
  it("R36-a saves the last slip number for a month", async () => {
    const { deskDataToRows, lastSlipByMonth } = await dbMap();
    const rows = deskDataToRows({
      version: 1,
      families: [],
      stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      distributions: [
        { cnic: "42101-1234567-1", date: "2026-12-01", slip: "2026-12-001", items: large },
        { cnic: "42101-7654321-9", date: "2026-12-20", slip: "2026-12-002", items: large },
        { cnic: "42101-1234567-1", date: "2027-01-05", slip: "2027-01-001", items: large },
      ],
    });

    expect(lastSlipByMonth(rows.distributions)).toEqual([
      { month: "2026-12", last_number: 2 },
      { month: "2027-01", last_number: 1 },
    ]);
  });
});

describe("R34 masked CNIC in database rows", () => {
  it("R34-a screen family rows use the masked CNIC", async () => {
    const { maskFamilyRows } = await dbMap();
    const rows = maskFamilyRows([fatima]);

    expect(rows[0].cnic).toBe("42101-*******-1");
    expect(JSON.stringify(rows)).not.toContain("42101-1234567-1");
  });
});

describe("R38 setup SQL", () => {
  it("R38-a setup SQL makes the four separate tables", () => {
    const sql = schemaSql();

    for (const table of ["families", "stock", "distributions", "slip_counters"]) {
      expect(sql).toMatch(new RegExp(`create table if not exists\\s+${table}\\b`));
    }
    expect(sql).toMatch(/insert into stock/);
    expect(sql).toMatch(/on conflict/);
    expect(sql).not.toMatch(/jsonb?/);
  });
});

describe("R37 unique CNIC", () => {
  it("R37-a setup SQL keeps the CNIC unique", () => {
    const sql = schemaSql();

    expect(sql).toMatch(/cnic\s+text\s+not null\s+unique/);
    expect(sql).toMatch(/slip\s+text\s+not null\s+unique/);
  });
});
