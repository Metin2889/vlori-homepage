import superjson from "superjson";
import { NotAuthenticatedError } from "./getSetServerSession";
import { ZodError } from "zod";

// Small helpers for consistent endpoint responses (backend only).
export const apiResponse = {
  ok(data: unknown) {
    return new Response(superjson.stringify(data), {
      headers: { "Content-Type": "application/json" },
    });
  },
  error(message: string, status = 400) {
    return new Response(superjson.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  },
  fromError(error: unknown) {
    if (error instanceof NotAuthenticatedError) {
      return apiResponse.error("Bitte melden Sie sich an.", 401);
    }
    if (error instanceof ZodError) {
      return apiResponse.error(error.issues.map((i) => i.message).join(", "), 400);
    }
    if (error instanceof ApiError) {
      return apiResponse.error(error.message, error.status);
    }
    console.error(error);
    return apiResponse.error(error instanceof Error ? error.message : "Unbekannter Fehler", 500);
  },
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}