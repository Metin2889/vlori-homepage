import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { UserLabel } from "../../helpers/userLabels";

export const schema = z.object({});
export type Conversation = {
  partner: UserLabel;
  lastMessage: string;
  lastAt: Date;
  lastFromMe: boolean;
  unread: number;
};
export type OutputType = { conversations: Conversation[] };

export const getConversations = (init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/messages/conversations`, "GET", undefined, init);