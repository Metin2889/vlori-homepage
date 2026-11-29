import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});
export type OutputType = {
  notifications: { id: number; title: string; body: string; link: string | null; isRead: boolean; createdAt: Date }[];
  searchAgents: { id: number; name: string; emailEnabled: boolean; createdAt: Date }[];
};

export const getNotifications = (init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/notifications/list`, "GET", undefined, init);