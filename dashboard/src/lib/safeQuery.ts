export type SafeQueryResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// Wraps a Prisma call so a missing/unreachable DATABASE_URL renders a friendly
// in-page notice instead of crashing the whole route during server render.
export async function safeQuery<T>(
  fn: () => Promise<T>,
): Promise<SafeQueryResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (err) {
    console.error("Database query failed", err);
    const message =
      err instanceof Error ? err.message : "Unknown database error";
    return { ok: false, error: message };
  }
}
