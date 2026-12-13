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

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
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

type SavedDesk = { version?: number; families?: Family[]; stock?: Record<string, number> };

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

  return {
    registerFamily(input) {
      const name = trimText(input.name);
      if (!name) return { ok: false, error: "Head name is required" };

      const cnic = trimText(input.cnic);
      if (!isCnic(cnic)) {
        return { ok: false, error: "CNIC must look like 42101-1234567-1" };
      }

      const phone = trimText(input.phone);
      if (!isPhone(phone)) {
        return { ok: false, error: "Phone must be 11 digits and start with 03" };
      }

      const area = trimText(input.area);
      if (!isArea(area)) {
        return {
          ok: false,
          error: "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir",
        };
      }

      if (!isMemberCount(input.members)) {
        return { ok: false, error: "Family members must be a whole number from 1 to 20" };
      }

      if (!isIncome(input.income)) {
        return { ok: false, error: "Income must be a whole number of rupees, 0 or more" };
      }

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

    distribute() {
      throw new Error("Not built yet");
    },

    getMonthlyReport() {
      throw new Error("Not built yet");
    },

    getData() {
      return {
        version: 1,
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
      };
    },
  };
}
