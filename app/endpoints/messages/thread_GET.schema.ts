import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { UserLabel } from "../../helpers/userLabels";

export const schema = z.object({ with: z.coerce.number().int() });
export type InputType = z.infer<typeof schema>;
export type OutputType = {
  partner: UserLabel;
  messages: { id: number; body: string; fromMe: boolean; createdAt: Date; isRead: boolean }[];
};

export const getThread = (params: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/messages/thread?with=${schema.parse(params).with}`, "GET", undefined, init);