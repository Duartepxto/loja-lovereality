import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { createDatabase } from "./database";
import { minimumPasswordLength } from "./auth-rules";
import { isMailEnabled, scheduleAuthMail } from "./mail.server";

export function createAuth(database: ReturnType<typeof createDatabase>, secret: string, baseURL: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const emailEnabled = isMailEnabled();
  return betterAuth({
    appName: "LoveReality",
    database: prismaAdapter(database, { provider: "mysql", transaction: true }),
    secret,
    baseURL,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: minimumPasswordLength,
      maxPasswordLength: 128,
      requireEmailVerification: emailEnabled,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: emailEnabled ? async ({ user, url }) => scheduleAuthMail(user.email, url, "reset") : undefined,
    },
    emailVerification: emailEnabled ? {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, url }) => scheduleAuthMail(user.email, url, "verify"),
    } : undefined,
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
