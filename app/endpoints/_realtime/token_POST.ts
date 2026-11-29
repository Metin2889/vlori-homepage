import { createToken } from "@floot/realtime";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { channels } from "../../helpers/realtimeChannels";

const json = (data: unknown, status = 200) =>
  new Response(superjson.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// Private, per-user grants only: a logged-in member may subscribe to their own inbox.
export async function handle(request: Request) {
  let userId: number;
  try {
    const { user } = await getServerUserSession(request);
    userId = user.id;
  } catch {
    return json({ error: "Nicht angemeldet" }, 401);
  }

  const result = await createToken({ userId: String(userId), channels: [channels.inbox(userId)], ttlSeconds: 3600 });
  if (!result.ok) {
    return json({ error: result.error.message }, 500);
  }
  return json({ token: result.token, wssEndpoint: result.wssEndpoint, userId: String(userId) });
}