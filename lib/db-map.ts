import { ITEMS, createRationDesk, maskCnic } from "./ration-desk";
import type { Family, Item, Status } from "./ration-desk";

export type FamilyRow = {
  id: number;
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: Status;
};

export type StockRow = {
  item: Item;
  quantity: number;
};

export type DistributionRow = {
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

export type FamilyInsert = Omit<FamilyRow, "id">;
export type DistributionInsert = Omit<DistributionRow, "id">;

export type DeskRows = {
  families: FamilyInsert[];
  stock: StockRow[];
  distributions: DistributionInsert[];
};

export type SlipCounterRow = {
  month: string;
  last_number: number;
};

type SavedDistribution = {
  cnic: string;
  date: string;
  slip: string;
  items: Record<Item, number>;
};

type SavedShape = {
  families?: Family[];
  stock?: Record<string, number>;
  distributions?: SavedDistribution[];
};

function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

function emptyStock(): Record<Item, number> {
  const stock = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 } as Record<Item, number>;
  for (const item of ITEMS) stock[item] = 0;
  return stock;
}

function toDeskFamily(row: FamilyRow): Family {
  return {
    name: row.name,
    cnic: row.cnic,
    phone: row.phone,
    area: row.area,
    members: row.members,
    income: row.income,
    status: row.status,
  };
}

function toDeskDistribution(row: DistributionRow): SavedDistribution {
  return {
    cnic: row.cnic,
    date: row.given_on,
    slip: row.slip,
    items: {
      flour: row.flour,
      rice: row.rice,
      sugar: row.sugar,
      oil: row.oil,
      daal: row.daal,
    },
  };
}

export function rowsToDeskData(rows: {
  families: FamilyRow[];
  stock: StockRow[];
  distributions: DistributionRow[];
}) {
  const stock = emptyStock();
  for (const row of rows.stock) {
    if (isItem(row.item) && Number.isInteger(row.quantity) && row.quantity >= 0) {
      stock[row.item] = row.quantity;
    }
  }

  return {
    version: 1,
    families: [...rows.families].sort((a, b) => a.id - b.id).map(toDeskFamily),
    stock,
    distributions: [...rows.distributions].sort((a, b) => a.id - b.id).map(toDeskDistribution),
  };
}

export function deskDataToRows(data: unknown): DeskRows {
  const saved = createRationDesk(data).getData() as SavedShape;

  return {
    families: (saved.families ?? []).map((family) => ({
      name: family.name,
      cnic: family.cnic,
      phone: family.phone,
      area: family.area,
      members: family.members,
      income: family.income,
      status: family.status,
    })),
    stock: ITEMS.map((item) => ({
      item,
      quantity: saved.stock?.[item] ?? 0,
    })),
    distributions: (saved.distributions ?? []).map((entry) => ({
      slip: entry.slip,
      cnic: entry.cnic,
      given_on: entry.date,
      flour: entry.items.flour,
      rice: entry.items.rice,
      sugar: entry.items.sugar,
      oil: entry.items.oil,
      daal: entry.items.daal,
    })),
  };
}

export function lastSlipByMonth(rows: DistributionInsert[]): SlipCounterRow[] {
  const last = new Map<string, number>();

  for (const row of rows) {
    const [year, month, number] = row.slip.split("-");
    const value = Number(number);
    if (!year || !month || !Number.isInteger(value)) continue;

    const key = `${year}-${month}`;
    last.set(key, Math.max(last.get(key) ?? 0, value));
  }

  return [...last.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, last_number]) => ({ month, last_number }));
}

export function maskFamilyRows(rows: FamilyRow[]): FamilyRow[] {
  return rows.map((row) => ({ ...row, cnic: maskCnic(row.cnic) }));
}
