import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});

export type OutputType = {
  unreadNotifications: number;
  unreadMessages: number;
};

export const getMeSummary = (init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/me/summary`, "GET", undefined, init);