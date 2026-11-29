import { getServerUserSession } from "./getServerUserSession";
import { User } from "./User";

// Returns the logged-in user or null (never throws for anonymous visitors).
export async function getOptionalUser(request: Request): Promise<User | null> {
  try {
    const { user } = await getServerUserSession(request);
    return user;
  } catch {
    return null;
  }
}