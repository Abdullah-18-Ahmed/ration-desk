import "server-only";
import postgres from "postgres";
import type { ISql } from "postgres";
import { createRationDesk } from "./ration-desk";
import type { RationDesk, Result } from "./ration-desk";
import { deskDataToRows, lastSlipByMonth, rowsToDeskData } from "./db-map";
import type { DistributionRow, FamilyRow, StockRow } from "./db-map";

const LOCK_KEY = 5512345;
const SAVE_ERROR = "Could not save to the database. Please try again.";

const globalForDatabase = globalThis as unknown as {
  rationDeskSql?: ReturnType<typeof postgres>;
};

function connection(): ReturnType<typeof postgres> {
  if (!globalForDatabase.rationDeskSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    globalForDatabase.rationDeskSql = postgres(url, {
      prepare: false,
      max: 1,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return globalForDatabase.rationDeskSql;
}

async function loadRows(db: ISql) {
  const families = await db<FamilyRow[]>`
    select id, cnic, name, phone, area, members, income, status
    from families
    order by id
  `;
  const stock = await db<StockRow[]>`select item, quantity from stock`;
  const distributions = await db<DistributionRow[]>`
    select id, slip, cnic, given_on::text as given_on, flour, rice, sugar, oil, daal
    from distributions
    order by id
  `;

  return rowsToDeskData({ families, stock, distributions });
}

async function saveRows(db: ISql, desk: RationDesk) {
  const rows = deskDataToRows(desk.getData());

  if (rows.families.length > 0) {
    await db`
      insert into families ${db(rows.families, "cnic", "name", "phone", "area", "members", "income", "status")}
      on conflict (cnic) do update set
        name = excluded.name,
        phone = excluded.phone,
        area = excluded.area,
        members = excluded.members,
        income = excluded.income,
        status = excluded.status
    `;
  }

  await db`
    insert into stock ${db(rows.stock, "item", "quantity")}
    on conflict (item) do update set quantity = excluded.quantity
  `;

  if (rows.distributions.length > 0) {
    await db`
      insert into distributions ${db(
        rows.distributions,
        "slip",
        "cnic",
        "given_on",
        "flour",
        "rice",
        "sugar",
        "oil",
        "daal",
      )}
      on conflict (slip) do nothing
    `;
  }

  const counters = lastSlipByMonth(rows.distributions);
  if (counters.length > 0) {
    await db`
      insert into slip_counters ${db(counters, "month", "last_number")}
      on conflict (month) do update
      set last_number = excluded.last_number, updated_at = now()
    `;
  }
}

export async function readDesk(): Promise<RationDesk> {
  const db = connection();
  return db.begin("isolation level repeatable read", async (tx) => {
    return createRationDesk(await loadRows(tx));
  });
}

export async function mutateDesk<T>(work: (desk: RationDesk) => Result<T>): Promise<Result<T>> {
  try {
    const db = connection();
    return await db.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(${LOCK_KEY})`;
      const desk = createRationDesk(await loadRows(tx));
      const result = work(desk);
      if (!result.ok) return result;

      await saveRows(tx, desk);
      return result;
    });
  } catch {
    return { ok: false, error: SAVE_ERROR };
  }
}
