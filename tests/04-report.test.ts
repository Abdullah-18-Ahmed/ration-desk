import { describe, expect, it } from "vitest";
import ReportScreen from "@/app/report/page";
import { currentLabels, draw } from "./menu-links";
import { createRationDesk, ITEMS, monthlyReportCsv } from "@/lib/ration-desk";
import type { Area, Item, RationDesk } from "@/lib/ration-desk";

type Person = {
  name: string;
  cnic: string;
  area: Area;
  members: number;
  income: number;
};

// Made-up families from the spec.
const FATIMA: Person = { name: "Fatima Bibi", cnic: "42101-1234567-1", area: "Orangi", members: 10, income: 40000 };
const SANA: Person = { name: "Sana Khan", cnic: "42101-4567890-4", area: "Korangi", members: 4, income: 32000 };
const IMRAN: Person = { name: "Imran Ali", cnic: "42101-5678901-5", area: "Lyari", members: 5, income: 40000 };
const AISHA: Person = { name: "Aisha Noor", cnic: "42101-6789012-6", area: "Malir", members: 10, income: 80000 };
const ROSA: Person = { name: "Rosa Masih", cnic: "42101-7890123-7", area: "Malir", members: 10, income: 79990 };
const AMNA: Person = { name: "Amna Shah", cnic: "42101-2345678-2", area: "Orangi", members: 10, income: 80010 };
const BILAL: Person = { name: "Bilal Ahmed", cnic: "42101-3456789-3", area: "Naya Nazimabad", members: 10, income: 120010 };
// R26-a needs a served Small family in Korangi while Sana stays not served.
const HINA: Person = { name: "Hina Raza", cnic: "42101-8901234-8", area: "Korangi", members: 4, income: 32000 };

const DECEMBER = "2026-12";

const amounts = (
  flour: number,
  rice: number,
  sugar: number,
  oil: number,
  daal: number,
): Record<Item, number> => ({ flour, rice, sugar, oil, daal });

const byArea = (counts: Partial<Record<Area, number>> = {}): Record<Area, number> => ({
  "Naya Nazimabad": 0,
  Orangi: 0,
  Korangi: 0,
  Lyari: 0,
  Malir: 0,
  ...counts,
});

const setStock = (desk: RationDesk, stock: Record<Item, number>): void => {
  for (const item of ITEMS) {
    expect(desk.correctStock(item, stock[item]).ok).toBe(true);
  }
};

/** A desk with plenty of stock and these families, registered in this order. */
const deskWith = (...people: Person[]): RationDesk => {
  const desk = createRationDesk();
  for (const person of people) {
    expect(desk.registerFamily({ ...person, phone: "03001234567" }).ok).toBe(true);
  }
  setStock(desk, amounts(1000, 1000, 1000, 1000, 1000));
  return desk;
};

const give = (desk: RationDesk, person: Person, date: string): void => {
  expect(desk.distribute(person.cnic, date).ok).toBe(true);
};

const rows = (csv: string): string[] => csv.split(/\r?\n/).filter((line) => line !== "");

describe("R22 how many families got ration", () => {
  it("R22-a: two families in the month count 2", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-05");
    give(desk, SANA, "2026-12-20");

    expect(desk.getMonthlyReport(DECEMBER).familiesServed).toBe(2);
  });

  it("R22-b: rations on the 1st and the 31st both count", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-01");
    give(desk, SANA, "2026-12-31");

    expect(desk.getMonthlyReport(DECEMBER).familiesServed).toBe(2);
  });

  it("R22-c: rations on 11-30 and 01-01 do not count", () => {
    const desk = deskWith(IMRAN, AISHA);
    give(desk, IMRAN, "2026-11-30");
    give(desk, AISHA, "2027-01-01");

    expect(desk.getMonthlyReport(DECEMBER).familiesServed).toBe(0);
  });

  it("R22-d: a family with two rations counts once", () => {
    const desk = deskWith(FATIMA);
    give(desk, FATIMA, "2026-12-01");
    give(desk, FATIMA, "2026-12-31");

    expect(desk.getMonthlyReport(DECEMBER).familiesServed).toBe(1);
  });
});

describe("R23 families by area", () => {
  it("R23-a: one in Orangi, one in Korangi, others 0", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-05");
    give(desk, SANA, "2026-12-20");

    expect(desk.getMonthlyReport(DECEMBER).byArea).toEqual(byArea({ Orangi: 1, Korangi: 1 }));
  });

  it("R23-b: a family with two rations counts once in its area", () => {
    const desk = deskWith(FATIMA);
    give(desk, FATIMA, "2026-12-01");
    give(desk, FATIMA, "2026-12-31");

    expect(desk.getMonthlyReport(DECEMBER).byArea).toEqual(byArea({ Orangi: 1 }));
  });

  it("R23-c: all five areas are 0 when nobody was served", () => {
    const desk = deskWith(FATIMA, SANA, IMRAN);
    give(desk, IMRAN, "2026-11-30");

    expect(desk.getMonthlyReport(DECEMBER).byArea).toEqual(byArea());
  });
});

describe("R24 how much of each item was used", () => {
  it("R24-a: Large plus Small uses 30/15/6/6/6", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-05");
    give(desk, SANA, "2026-12-20");

    expect(desk.getMonthlyReport(DECEMBER).stockUsed).toEqual(amounts(30, 15, 6, 6, 6));
  });

  it("R24-b: rations on the month edges are used", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-01");
    give(desk, SANA, "2026-12-31");

    expect(desk.getMonthlyReport(DECEMBER).stockUsed).toEqual(amounts(30, 15, 6, 6, 6));
  });

  it("R24-c: rations outside the month use nothing", () => {
    const desk = deskWith(IMRAN, AISHA);
    give(desk, IMRAN, "2026-11-30");
    give(desk, AISHA, "2027-01-01");

    expect(desk.getMonthlyReport(DECEMBER).stockUsed).toEqual(amounts(0, 0, 0, 0, 0));
  });

  it("R24-d: a refused attempt uses nothing", () => {
    const desk = deskWith(FATIMA, SANA);
    setStock(desk, amounts(20, 10, 4, 4, 4));
    give(desk, FATIMA, "2026-12-05");
    expect(desk.distribute(SANA.cnic, "2026-12-10").ok).toBe(false);

    expect(desk.getMonthlyReport(DECEMBER).stockUsed).toEqual(amounts(20, 10, 4, 4, 4));
  });
});

describe("R25 eligible families not served", () => {
  it("R25-a: an eligible family with no ration is listed", () => {
    const desk = deskWith(FATIMA, SANA);
    give(desk, FATIMA, "2026-12-05");

    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([SANA.cnic]);
  });

  it("R25-b: review and not-eligible families are not listed", () => {
    const desk = deskWith(AMNA, BILAL);

    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([]);
  });

  it("R25-c: Rs 8,000 per person is listed", () => {
    const desk = deskWith(AISHA);

    expect(desk.getMonthlyReport(DECEMBER).notServed).toContain(AISHA.cnic);
  });

  it("R25-d: Rs 8,001 per person is not listed", () => {
    const desk = deskWith(AMNA);

    expect(desk.getMonthlyReport(DECEMBER).notServed).not.toContain(AMNA.cnic);
  });

  it("R25-e: Rs 7,999 per person is listed", () => {
    const desk = deskWith(ROSA);

    expect(desk.getMonthlyReport(DECEMBER).notServed).toContain(ROSA.cnic);
  });

  it("R25-f: served on 12-01 is listed in January, not December", () => {
    const desk = deskWith(SANA);
    give(desk, SANA, "2026-12-01");

    expect(desk.getMonthlyReport(DECEMBER).notServed).not.toContain(SANA.cnic);
    expect(desk.getMonthlyReport("2027-01").notServed).toContain(SANA.cnic);
  });

  it("R25-g: the list keeps registration order", () => {
    const desk = deskWith(SANA, ROSA);

    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([SANA.cnic, ROSA.cnic]);
  });
});

describe("R26 CSV download", () => {
  it("R26-a: the CSV has a header row, the file name and the same numbers", () => {
    const desk = deskWith(FATIMA, SANA, HINA);
    give(desk, FATIMA, "2026-12-05");
    give(desk, HINA, "2026-12-20");

    const { fileName, csv } = monthlyReportCsv(desk, DECEMBER);

    expect(fileName).toBe("report-2026-12.csv");
    expect(rows(csv)).toEqual([
      "Part,Label,Value",
      "Month,2026-12,",
      "Families served,,2",
      "Area,Naya Nazimabad,0",
      "Area,Orangi,1",
      "Area,Korangi,1",
      "Area,Lyari,0",
      "Area,Malir,0",
      "Item used,flour (kg),30",
      "Item used,rice (kg),15",
      "Item used,sugar (kg),6",
      "Item used,oil (litres),6",
      "Item used,daal (kg),6",
      "Not served,Sana Khan,42101-*******-4",
    ]);
  });

  it("R26-b: an empty month shows all areas and items as 0", () => {
    const desk = createRationDesk();

    const { csv } = monthlyReportCsv(desk, DECEMBER);

    expect(rows(csv)).toEqual([
      "Part,Label,Value",
      "Month,2026-12,",
      "Families served,,0",
      "Area,Naya Nazimabad,0",
      "Area,Orangi,0",
      "Area,Korangi,0",
      "Area,Lyari,0",
      "Area,Malir,0",
      "Item used,flour (kg),0",
      "Item used,rice (kg),0",
      "Item used,sugar (kg),0",
      "Item used,oil (litres),0",
      "Item used,daal (kg),0",
    ]);
  });

  it("R26-c: the CSV has the masked CNIC, not the full one", () => {
    const desk = deskWith(SANA);

    const { csv } = monthlyReportCsv(desk, DECEMBER);

    expect(csv).toContain("42101-*******-4");
    expect(csv).not.toContain(SANA.cnic);
  });

  it("R26-d: a name with a comma is quoted", () => {
    const desk = deskWith({ ...SANA, name: "Khan, Sana" });

    const { csv } = monthlyReportCsv(desk, DECEMBER);

    expect(rows(csv)).toContain('Not served,"Khan, Sana",42101-*******-4');
  });
});

describe("Change 1: Report menu", () => {
  it("R31-a: the Report screen marks only Report as current", () => {
    expect(currentLabels(draw(ReportScreen))).toEqual(["Report"]);
  });
});

describe("Change 2: current details in the report", () => {
  const edit = (desk: RationDesk, person: Person, changes: Partial<Person>) => {
    const { name, area, members, income } = { ...person, ...changes };
    expect(desk.editFamily(person.cnic, { name, area, members, income, phone: "03001234567" }).ok).toBe(true);
  };

  it("R36-a: a ration counts in the family's current area", () => {
    const desk = deskWith(FATIMA);
    give(desk, FATIMA, "2026-12-05");
    edit(desk, FATIMA, { area: "Malir" });

    expect(desk.getMonthlyReport(DECEMBER).byArea).toEqual(byArea({ Malir: 1 }));
  });

  it("R36-b: a family edited into review is not listed as not served", () => {
    const desk = deskWith(FATIMA);
    edit(desk, FATIMA, { income: 80010 });

    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([]);
  });

  it("R36-c: items used do not change after an edit", () => {
    const desk = deskWith(FATIMA);
    give(desk, FATIMA, "2026-12-05");
    edit(desk, FATIMA, { members: 4, income: 16000 });

    expect(desk.getMonthlyReport(DECEMBER).stockUsed).toEqual(amounts(20, 10, 4, 4, 4));
  });

  it("R36-d: an approved family with no ration is listed", () => {
    const desk = deskWith(AMNA);
    expect(desk.reviewFamily(AMNA.cnic, "approve").ok).toBe(true);

    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([AMNA.cnic]);
  });
});
