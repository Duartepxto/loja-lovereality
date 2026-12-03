import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { createDatabase } from "./database";
import { minimumPasswordLength } from "./auth-rules";

export function createAuth(database: ReturnType<typeof createDatabase>, secret: string, baseURL: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return betterAuth({
    appName: "LoveReality",
    database: prismaAdapter(database, { provider: "mysql", transaction: true }),
    secret,
    baseURL,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: minimumPasswordLength,
      maxPasswordLength: 128,
    },
    socialProviders: clientId && clientSecret ? {
      google: { clientId, clientSecret, requireEmailVerification: true },
    } : undefined,
    user: {
      additionalFields: {
        role: { type: ["CUSTOMER", "ADMIN", "OWNER"], defaultValue: "CUSTOMER", input: false },
      },
    },
    session: { cookieCache: { enabled: false } },
    rateLimit: { enabled: true, storage: "database" },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
    },
    advanced: { cookiePrefix: "lovereality" },
  });
}
