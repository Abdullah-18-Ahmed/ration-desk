import { json, numeric, readBody, READ_ERROR, text } from "@/lib/api";
import { mutateDesk, readDesk } from "@/lib/db";
import { maskCnic } from "@/lib/ration-desk";
import type { Family, RationDesk } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

type Saved = { families?: Family[] };

type FoundFamily = { family: Family } | { error: string };

function findFamily(desk: RationDesk, maskedCnic: string): FoundFamily {
  const data = desk.getData() as Saved;
  const wanted = maskedCnic.trim();
  const matches = (data.families ?? []).filter((family) => maskCnic(family.cnic) === wanted);

  if (matches.length === 1) return { family: matches[0] };
  if (matches.length === 0) {
    return { error: `No family is registered with CNIC ${maskCnic(wanted)}` };
  }
  return { error: "More than one family has this masked CNIC. Refresh the list and try again." };
}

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

  const action = text(input.action);

  if (action === "edit") {
    const result = await mutateDesk((desk) => {
      const found = findFamily(desk, text(input.cnic));
      if ("error" in found) return { ok: false, error: found.error };

      return desk.editFamily(found.family.cnic, {
        name: text(input.name),
        phone: text(input.phone),
        area: text(input.area),
        members: numeric(input.members),
        income: numeric(input.income),
      });
    });

    return json(result);
  }

  if (action === "review") {
    const decision = text(input.decision);
    if (decision !== "approve" && decision !== "reject") {
      return json({ ok: false, error: "Decision must be approve or reject" }, 400);
    }

    const result = await mutateDesk((desk) => {
      const found = findFamily(desk, text(input.cnic));
      if ("error" in found) return { ok: false, error: found.error };

      return desk.reviewFamily(found.family.cnic, decision);
    });

    return json(result);
  }

  if (action !== "") {
    return json({ ok: false, error: "Unknown action" }, 400);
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
