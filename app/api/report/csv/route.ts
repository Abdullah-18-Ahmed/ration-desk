import { json, READ_ERROR } from "@/lib/api";
import { readDesk } from "@/lib/db";
import { monthlyReportCsv } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return json({ ok: false, error: "Month must look like 2026-12" }, 400);
  }

  try {
    const desk = await readDesk();
    const { fileName, csv } = monthlyReportCsv(desk, month);
    return new Response(csv, {
      headers: {
        "cache-control": "no-store",
        "content-disposition": `attachment; filename="${fileName}"`,
        "content-type": "text/csv; charset=utf-8",
      },
    });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}
