import { json, READ_ERROR } from "@/lib/api";
import { readDesk } from "@/lib/db";
import { homeSummary } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const today = new URL(request.url).searchParams.get("today") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
    return json({ ok: false, error: "Date must look like 2026-12-14" }, 400);
  }

  try {
    const desk = await readDesk();
    return json({ ok: true, summary: homeSummary(desk, today) });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}
