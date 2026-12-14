import { json, READ_ERROR } from "@/lib/api";
import { readDesk } from "@/lib/db";
import { maskCnic } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return json({ ok: false, error: "Month must look like 2026-12" }, 400);
  }

  try {
    const desk = await readDesk();
    const report = desk.getMonthlyReport(month);
    const notServed = report.notServed.map((cnic) => ({
      name: desk.getFamily(cnic)?.name ?? "",
      cnic: maskCnic(cnic),
    }));
    return json({ ok: true, report: { ...report, notServed } });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}
