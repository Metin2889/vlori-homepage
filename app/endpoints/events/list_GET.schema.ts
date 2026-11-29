import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});
export type EventItem = {
  id: number;
  title: string;
  type: string;
  description: string;
  startsAt: Date;
  city: string;
  isOnline: boolean;
  organizer: string;
  module: string | null;
  capacity: number | null;
  attendees: number;
  registered: boolean;
};
export type OutputType = { events: EventItem[] };

export const getEvents = (init?: RequestInit) => apiFetch<OutputType>(`/_api/events/list`, "GET", undefined, init);