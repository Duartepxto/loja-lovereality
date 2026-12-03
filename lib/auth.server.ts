import "server-only";

import { headers } from "next/headers";
import { createAuth } from "./auth-config";
import { createDatabase } from "./database";

type AuthServices = {
  auth: ReturnType<typeof createAuth>;
  database: ReturnType<typeof createDatabase>;
};

const globalAuth = globalThis as typeof globalThis & { loverealityAuth?: AuthServices };

export function getAuthServices() {
  const databaseUrl = process.env.AUTH_DATABASE_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!databaseUrl || !secret || !baseURL) return null;

  if (!globalAuth.loverealityAuth) {
    const database = createDatabase(databaseUrl);
    globalAuth.loverealityAuth = { auth: createAuth(database, secret, baseURL), database };
  }
  return globalAuth.loverealityAuth;
}

export function isGoogleEnabled() {
  return Boolean(getAuthServices() && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export async function getSession() {
  const services = getAuthServices();
  return services ? services.auth.api.getSession({ headers: await headers() }) : null;
}
