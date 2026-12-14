import { json, numeric, readBody, READ_ERROR, text } from "@/lib/api";
import { mutateDesk, readDesk } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const desk = await readDesk();
    return json({
      ok: true,
      stock: desk.getStock(),
      low: desk.getLowStockItems(),
    });
  } catch {
    return json({ ok: false, error: READ_ERROR }, 503);
  }
}

export async function POST(request: Request) {
  const input = await readBody(request);
  if (!input) {
    return json({ ok: false, error: "Send the stock details as JSON" }, 400);
  }

  const action = text(input.action);
  if (action !== "add" && action !== "correct") {
    return json({ ok: false, error: "Action must be add or correct" }, 400);
  }

  const item = text(input.item);
  const quantity = numeric(input.quantity);
  const result = await mutateDesk((desk) =>
    action === "correct" ? desk.correctStock(item, quantity) : desk.addStock(item, quantity),
  );

  return json(result);
}
