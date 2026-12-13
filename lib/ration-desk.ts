/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** The details that can be edited. The CNIC cannot be changed. */
export type FamilyEdit = Omit<FamilyInput, "cnic">;

/** What a supervisor decides about a family in review. */
export type ReviewDecision = "approve" | "reject";

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** The live numbers on the Home screen. */
export type HomeSummary = {
  familiesRegistered: number; // every registered family, whatever its status
  lowStockItems: Item[]; // items at or below their low limit
  rationsToday: number; // successful rations dated today
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  reviewFamily(cnic: string, decision: ReviewDecision): Result<{ status: Status }>;
  editFamily(cnic: string, changes: FamilyEdit): Result<{ status: Status }>;
  addStock(item: string, quantity: number): Result;
  correctStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.trim().split("-");
  if (parts.length === 3) return `${parts[0]}-*******-${parts[2]}`;

  const digits = cnic.replace(/\D/g, "");
  if (digits.length < 6) return "*******";
  return `${digits.slice(0, 5)}-*******-${digits.slice(-1)}`;
}

type Distribution = {
  cnic: string;
  date: string;
  slip: string;
  items: Record<Item, number>;
};

type SavedDesk = {
  version?: number;
  families?: Family[];
  stock?: Record<string, number>;
  distributions?: Distribution[];
};

function trimText(value: string): string {
  return value.trim();
}

function isCnic(value: string): boolean {
  return /^\d{5}-\d{7}-\d$/.test(value);
}

function isPhone(value: string): boolean {
  return /^03\d{9}$/.test(value);
}

function isArea(value: string): boolean {
  return (AREAS as readonly string[]).includes(value);
}

function isMemberCount(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 20;
}

function isIncome(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

function statusFor(income: number, members: number): Status {
  const perPerson = Math.floor(income / members);
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

/** The message for the first wrong detail after the name and CNIC, or undefined if all are right. */
function detailsError(phone: string, area: string, members: number, income: number): string | undefined {
  if (!isPhone(phone)) return "Phone must be 11 digits and start with 03";
  if (!isArea(area)) return "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir";
  if (!isMemberCount(members)) return "Family members must be a whole number from 1 to 20";
  if (!isIncome(income)) return "Income must be a whole number of rupees, 0 or more";
  return undefined;
}

/** Whole calendar days between two date-only values like "2026-12-05". */
function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const start = Date.UTC(fy, fm - 1, fd);
  const end = Date.UTC(ty, tm - 1, td);
  return Math.round((end - start) / 86400000);
}

/** The ration package for a family size: Small for 1 to 4 members, Large for 5 to 20. */
export function packageFor(members: number): Record<Item, number> {
  if (members <= 4) {
    return { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
  }
  return { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
}

const LOW_LIMITS: Record<Item, number> = {
  flour: 5,
  rice: 5,
  sugar: 5,
  oil: 10,
  daal: 5,
};

/** Counts each CNIC's family once, in the area it is registered in. */
function countByArea(families: Family[], cnics: Set<string>): Record<Area, number> {
  const counts = { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 } as Record<Area, number>;
  for (const family of families) {
    if (cnics.has(family.cnic)) counts[family.area as Area] += 1;
  }
  return counts;
}

/** Adds up the items given in these rations. */
function totalItems(rations: Distribution[]): Record<Item, number> {
  const totals = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 } as Record<Item, number>;
  for (const ration of rations) {
    for (const item of ITEMS) totals[item] += ration.items[item];
  }
  return totals;
}

/** Puts a CSV field in quotes if it has a comma, a quote or a new line. */
function csvField(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The monthly report as a CSV file, with every CNIC masked. */
export function monthlyReportCsv(desk: RationDesk, month: string): { fileName: string; csv: string } {
  const report = desk.getMonthlyReport(month);
  const rows: (string | number)[][] = [
    ["Part", "Label", "Value"],
    ["Month", month, ""],
    ["Families served", "", report.familiesServed],
    ...AREAS.map((area) => ["Area", area, report.byArea[area]]),
    ...ITEMS.map((item) => ["Item used", `${item} (${item === "oil" ? "litres" : "kg"})`, report.stockUsed[item]]),
    ...report.notServed.map((cnic) => ["Not served", desk.getFamily(cnic)?.name ?? "", maskCnic(cnic)]),
  ];
  const csv = rows.map((row) => row.map(csvField).join(",")).join("\n");
  return { fileName: `report-${month}.csv`, csv };
}

/** The Home numbers for one day. `today` is like "2026-12-14". */
export function homeSummary(desk: RationDesk, today: string): HomeSummary {
  const data = desk.getData() as SavedDesk;
  return {
    familiesRegistered: (data.families ?? []).length,
    lowStockItems: desk.getLowStockItems(),
    rationsToday: (data.distributions ?? []).filter((entry) => entry.date === today).length,
  };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data = (saved ?? {}) as SavedDesk;
  const families: Family[] = Array.isArray(data.families)
    ? data.families.map((family) => ({ ...family }))
    : [];

  const stock = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 } as Record<Item, number>;
  for (const item of ITEMS) {
    const value = data.stock?.[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      stock[item] = value;
    }
  }

  const distributions: Distribution[] = Array.isArray(data.distributions)
    ? data.distributions.map((entry) => ({ ...entry, items: { ...entry.items } }))
    : [];

  return {
    registerFamily(input) {
      const name = trimText(input.name);
      if (!name) return { ok: false, error: "Head name is required" };

      const cnic = trimText(input.cnic);
      if (!isCnic(cnic)) {
        return { ok: false, error: "CNIC must look like 42101-1234567-1" };
      }

      const phone = trimText(input.phone);
      const area = trimText(input.area);
      const error = detailsError(phone, area, input.members, input.income);
      if (error) return { ok: false, error };

      if (families.some((family) => family.cnic === cnic)) {
        return { ok: false, error: "This CNIC is already registered" };
      }

      const family: Family = {
        name,
        cnic,
        phone,
        area,
        members: input.members,
        income: input.income,
        status: statusFor(input.income, input.members),
      };
      families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic) {
      return families.find((family) => family.cnic === trimText(cnic));
    },

    reviewFamily(cnic, decision) {
      const typed = trimText(cnic);
      const family = families.find((entry) => entry.cnic === typed);
      if (!family) {
        return { ok: false, error: `No family is registered with CNIC ${maskCnic(typed)}` };
      }
      if (family.status !== "review") {
        return { ok: false, error: "Only a family in review can be approved or rejected" };
      }
      if (decision !== "approve" && decision !== "reject") {
        return { ok: false, error: "Decision must be approve or reject" };
      }
      family.status = decision === "approve" ? "eligible" : "not_eligible";
      return { ok: true, status: family.status };
    },

    editFamily(cnic, changes) {
      const typed = trimText(cnic);
      const family = families.find((entry) => entry.cnic === typed);
      if (!family) {
        return { ok: false, error: `No family is registered with CNIC ${maskCnic(typed)}` };
      }

      const name = trimText(changes.name);
      if (!name) return { ok: false, error: "Head name is required" };

      const phone = trimText(changes.phone);
      const area = trimText(changes.area);
      const { members, income } = changes;
      const error = detailsError(phone, area, members, income);
      if (error) return { ok: false, error };

      // A supervisor's decision stays unless the members or income change.
      const status =
        members !== family.members || income !== family.income ? statusFor(income, members) : family.status;
      Object.assign(family, { name, phone, area, members, income, status });
      return { ok: true, status };
    },

    addStock(item, quantity) {
      if (!isItem(item)) {
        return { ok: false, error: "Item must be one of: flour, rice, sugar, oil, daal" };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0" };
      }
      stock[item] += quantity;
      return { ok: true };
    },

    correctStock(item, quantity) {
      if (!isItem(item)) {
        return { ok: false, error: "Item must be one of: flour, rice, sugar, oil, daal" };
      }
      if (!Number.isInteger(quantity) || quantity < 0) {
        return { ok: false, error: "Total must be a whole number, 0 or more" };
      }
      stock[item] = quantity;
      return { ok: true };
    },

    getStock() {
      return { ...stock };
    },

    getLowStockItems() {
      return ITEMS.filter((item) => stock[item] <= LOW_LIMITS[item]);
    },

    distribute(cnic, date) {
      const typed = trimText(cnic);
      const family = families.find((entry) => entry.cnic === typed);
      if (!family) {
        return {
          ok: false,
          error: `No family is registered with CNIC ${maskCnic(typed)}`,
        };
      }

      if (family.status === "review") {
        return { ok: false, error: "This family is under review and cannot get ration" };
      }

      if (family.status === "not_eligible") {
        return { ok: false, error: "This family is not eligible for ration" };
      }

      const past = distributions.filter((entry) => entry.cnic === family.cnic);
      if (past.length > 0) {
        const last = past.map((entry) => entry.date).reduce((a, b) => (a > b ? a : b));
        if (daysBetween(last, date) < 30) {
          return {
            ok: false,
            error: "This family already got ration in the last 30 days",
          };
        }
      }

      const pkg = packageFor(family.members);
      const shortItem = ITEMS.find((item) => stock[item] < pkg[item]);
      if (shortItem) {
        return {
          ok: false,
          error: `Not enough stock for ${shortItem}`,
        };
      }

      for (const item of ITEMS) {
        stock[item] -= pkg[item];
      }

      const month = date.slice(0, 7);
      const given = distributions.filter((entry) => entry.date.slice(0, 7) === month).length;
      const slip = `${month}-${String(given + 1).padStart(3, "0")}`;

      distributions.push({ cnic: family.cnic, date, slip, items: { ...pkg } });

      return { ok: true, slip, package: pkg };
    },

    getMonthlyReport(month) {
      const inMonth = distributions.filter((entry) => entry.date.slice(0, 7) === month);
      const served = new Set(inMonth.map((entry) => entry.cnic));
      return {
        familiesServed: served.size,
        byArea: countByArea(families, served),
        stockUsed: totalItems(inMonth),
        notServed: families
          .filter((family) => family.status === "eligible" && !served.has(family.cnic))
          .map((family) => family.cnic),
      };
    },

    getData() {
      return {
        version: 1,
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        distributions: distributions.map((entry) => ({ ...entry, items: { ...entry.items } })),
      };
    },
  };
}
