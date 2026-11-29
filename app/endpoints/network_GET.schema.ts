import { z } from "zod";
import { apiFetch } from "../helpers/apiFetch";
import type { UserLabel } from "../helpers/userLabels";

export const schema = z.object({});
export type NetworkPerson = UserLabel & { modules: string[]; city: string; verified: boolean; since?: Date };
export type OutputType = {
  connections: NetworkPerson[];
  incoming: NetworkPerson[];
  outgoing: NetworkPerson[];
  suggestions: (NetworkPerson & { shared: string[] })[];
};

export const getNetwork = (init?: RequestInit) => apiFetch<OutputType>(`/_api/network`, "GET", undefined, init);