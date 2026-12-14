import { json, numeric, readBody, READ_ERROR, text } from "@/lib/api";
import { mutateDesk, readDesk } from "@/lib/db";
import { maskCnic } from "@/lib/ration-desk";
import type { Family } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

type Saved = { families?: Family[] };

export async function GET() {
  try {
    const desk = await readDesk();
    const data = desk.getData() as Saved;
    const families = (data.families ?? []).map((family) => ({
      name: family.name,
      cnic: maskCnic(family.cnic),
      phone: family.phone,
      area: family.area,
      members: family.members,
      income: family.income,
      status: family.status,
    }));
    return json({ ok: true, families });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}

export async function POST(request: Request) {
  const input = await readBody(request);
  if (!input) {
    return json({ ok: false, error: "Send the family details as JSON" }, 400);
  }

  const result = await mutateDesk((desk) =>
    desk.registerFamily({
      name: text(input.name),
      cnic: text(input.cnic),
      phone: text(input.phone),
      area: text(input.area),
      members: numeric(input.members),
      income: numeric(input.income),
    }),
  );

  return json(result);
}
