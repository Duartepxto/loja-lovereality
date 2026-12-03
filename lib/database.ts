import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

export function createDatabase(connectionString: string) {
  const url = new URL(connectionString);
  if (url.protocol !== "mysql:" || !url.pathname.slice(1)) {
    throw new Error("Expected a MySQL connection URL with a database name.");
  }
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: 5,
    ssl: url.searchParams.get("ssl") === "true" ? { rejectUnauthorized: true } : undefined,
  });
  return new PrismaClient({ adapter });
}
