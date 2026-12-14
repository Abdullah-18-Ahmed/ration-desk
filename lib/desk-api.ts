export const CONNECTION_ERROR = "Could not reach the desk. Check the connection and try again.";

type Envelope = { ok?: boolean; error?: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new Error(CONNECTION_ERROR);
  }

  let body: (T & Envelope) | null;
  try {
    body = (await response.json()) as T & Envelope;
  } catch {
    body = null;
  }

  if (!response.ok || body === null || body.ok !== true) {
    throw new Error(body?.error ?? CONNECTION_ERROR);
  }

  return body as T;
}

export function getJson<T>(path: string): Promise<T> {
  return request<T>(path, { cache: "no-store" });
}

export function postJson<T>(path: string, payload: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function errorMessage(reason: unknown): string {
  if (reason instanceof TypeError) return CONNECTION_ERROR;
  if (reason instanceof Error && reason.message !== "") return reason.message;
  return CONNECTION_ERROR;
}
