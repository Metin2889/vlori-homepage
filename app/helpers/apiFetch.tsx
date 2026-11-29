import superjson from "superjson";

// Typed fetch wrapper used by endpoint schema files.
export async function apiFetch<T>(
  url: string,
  method: "GET" | "POST",
  body?: unknown,
  init?: RequestInit
): Promise<T> {
  const result = await fetch(url, {
    method,
    ...(method === "POST" ? { body: superjson.stringify(body ?? {}) } : {}),
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
  });
  const text = await result.text();
  if (!result.ok) {
    let message = "Anfrage fehlgeschlagen";
    try {
      message = superjson.parse<{ error: string }>(text).error ?? message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return superjson.parse<T>(text);
}