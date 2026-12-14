import { json, readBody, READ_ERROR, text } from "@/lib/api";
import { mutateDesk, readDesk } from "@/lib/db";
import { maskCnic } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

type Distribution = {
  cnic: string;
  date: string;
  slip: string;
  items: Record<Item, number>;
};

type Saved = { distributions?: Distribution[] };

function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!isDate(date)) {
    return json({ ok: false, error: "Date must look like 2026-12-14" }, 400);
  }

  try {
    const desk = await readDesk();
    const data = desk.getData() as Saved;
    const rations = (data.distributions ?? [])
      .filter((entry) => entry.date === date)
      .map((entry) => ({ slip: entry.slip, cnic: maskCnic(entry.cnic) }));
    return json({ ok: true, rations });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}

export async function POST(request: Request) {
  const input = await readBody(request);
  if (!input) {
    return json({ ok: false, error: "Send the CNIC and date as JSON" }, 400);
  }

  const cnic = text(input.cnic);
  const date = text(input.date);
  if (!isDate(date)) {
    return json({ ok: false, error: "Date must look like 2026-12-14" }, 400);
  }

  const result = await mutateDesk((desk) => desk.distribute(cnic, date));
  return json(result);
}
