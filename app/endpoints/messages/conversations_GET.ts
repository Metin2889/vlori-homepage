import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { userLabels } from "../../helpers/userLabels";
import type { OutputType, Conversation } from "./conversations_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const rows = await db
      .selectFrom("messages")
      .selectAll()
      .where((eb) => eb.or([eb("senderId", "=", user.id), eb("recipientId", "=", user.id)]))
      .orderBy("createdAt", "desc")
      .limit(1000)
      .execute();
    const byPartner = new Map<number, { last: (typeof rows)[number]; unread: number }>();
    for (const m of rows) {
      const pid = m.senderId === user.id ? m.recipientId : m.senderId;
      const entry = byPartner.get(pid) ?? { last: m, unread: 0 };
      if (m.recipientId === user.id && !m.isRead) entry.unread++;
      byPartner.set(pid, entry);
    }
    const labels = await userLabels(Array.from(byPartner.keys()));
    const conversations: Conversation[] = Array.from(byPartner.entries())
      .filter(([pid]) => labels.has(pid))
      .map(([pid, e]) => ({
        partner: labels.get(pid)!,
        lastMessage: e.last.body,
        lastAt: e.last.createdAt,
        lastFromMe: e.last.senderId === user.id,
        unread: e.unread,
      }));
    return apiResponse.ok({ conversations } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}