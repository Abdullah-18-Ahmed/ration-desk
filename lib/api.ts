export const READ_ERROR = "Could not reach the database. Please try again.";

const NO_STORE = { "cache-control": "no-store" };

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE });
}

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function numeric(value: unknown): number {
  return typeof value === "number" ? value : Number.NaN;
}
