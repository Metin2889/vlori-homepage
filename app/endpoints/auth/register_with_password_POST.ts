import { db } from "../../helpers/db";
import { schema } from "./register_with_password_POST.schema";
import { randomBytes } from "crypto";
import {
  setServerSession,
  SessionExpirationSeconds,
} from "../../helpers/getSetServerSession";
import { generatePasswordHash } from "../../helpers/generatePasswordHash";
import { User } from "../../helpers/User";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const { email: rawEmail, password, displayName, accountType, companyName } =
      schema.parse(json);
    const email = rawEmail.toLowerCase();

    const existingUser = await db
      .selectFrom("users")
      .select("id")
      .where("email", "=", email)
      .limit(1)
      .execute();

    if (existingUser.length > 0) {
      return new Response(
        superjson.stringify({
          message: "Diese E-Mail-Adresse ist bereits registriert. Bitte melden Sie sich an.",
        }),
        { status: 409, headers: { "Content-Type": "application/json" } }
      );
    }

    const passwordHash = await generatePasswordHash(password);

    const newUser = await db.transaction().execute(async (trx) => {
      const [user] = await trx
        .insertInto("users")
        .values({ email, displayName, role: "user", accountType })
        .returning(["id", "email", "displayName", "avatarUrl", "accountType"])
        .execute();

      await trx
        .insertInto("userPasswords")
        .values({ userId: user.id, passwordHash })
        .execute();

      if (accountType === "consultant") {
        await trx
          .insertInto("consultantProfiles")
          .values({ userId: user.id, headline: "SAP-Berater/in" })
          .execute();
      } else {
        await trx
          .insertInto("companies")
          .values({ ownerUserId: user.id, name: companyName ?? displayName })
          .execute();
      }

      await trx
        .insertInto("notifications")
        .values({
          userId: user.id,
          title: "Willkommen bei vlori 🌸",
          body:
            accountType === "consultant"
              ? "Vervollständigen Sie Ihr Expertenprofil, damit unser Matching passende SAP-Projekte für Sie findet."
              : "Veröffentlichen Sie Ihr erstes SAP-Projekt kostenlos – passende Berater werden automatisch vorgeschlagen.",
          link: accountType === "consultant" ? "/profil/bearbeiten" : "/projekte/neu",
        })
        .execute();

      return user;
    });

    const sessionId = randomBytes(32).toString("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SessionExpirationSeconds * 1000);

    await db
      .insertInto("sessions")
      .values({ id: sessionId, userId: newUser.id, createdAt: now, lastAccessed: now, expiresAt })
      .execute();

    const user: User = {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
      avatarUrl: newUser.avatarUrl,
      role: "user",
      accountType: newUser.accountType,
    };

    const response = new Response(superjson.stringify({ user }), {
      headers: { "Content-Type": "application/json" },
    });

    await setServerSession(response, {
      id: sessionId,
      createdAt: now.getTime(),
      lastAccessed: now.getTime(),
    });

    return response;
  } catch (error: unknown) {
    console.error("Registration error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Registrierung fehlgeschlagen";
    return new Response(superjson.stringify({ message: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}