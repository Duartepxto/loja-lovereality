import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { minimumPasswordLength } from "../lib/auth-rules";
import { createDatabase } from "../lib/database";

config({ path: ".env.database.local", quiet: true });

async function createOwner() {
  const name = process.env.LOVEREALITY_OWNER_NAME?.trim();
  const email = process.env.LOVEREALITY_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.LOVEREALITY_OWNER_PASSWORD;
  const url = process.env.DATABASE_ADMIN_URL;
  if (!name || name.length > 160 || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !password || password.length < minimumPasswordLength || password.length > 128 || !url) {
    throw new Error("Provide a name, email address, password (12–128 characters) and DATABASE_ADMIN_URL.");
  }

  const database = createDatabase(url);
  try {
    const id = randomUUID();
    const passwordHash = await hashPassword(password);
    await database.$transaction(async (transaction) => {
      if (await transaction.user.findFirst({ where: { role: "OWNER" }, select: { id: true } })) {
        throw new Error("An owner already exists.");
      }
      if (await transaction.user.findUnique({ where: { email }, select: { id: true } })) {
        throw new Error("Use an email address not registered in this store.");
      }
      await transaction.user.create({
        data: {
          id, name, email, role: "OWNER",
          accounts: { create: { id: randomUUID(), providerId: "credential", accountId: id, password: passwordHash } },
        },
      });
    }, { isolationLevel: "Serializable" });
    console.log("Owner account created.");
  } finally {
    await database.$disconnect();
  }
}

createOwner().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Could not create the owner.");
  process.exitCode = 1;
});
