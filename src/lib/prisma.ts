import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "./cloudflare";

/**
 * Cliente de base de datos.
 * - En local (npm run dev): SQLite en prisma/dev.db, con una sola instancia.
 * - En Cloudflare Workers: D1 a través de @prisma/adapter-d1, con un cliente
 *   por petición (Workers no permite reutilizar conexiones entre peticiones).
 *
 * `prisma` es un Proxy, así el resto del código lo usa igual en ambos entornos.
 */

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function localClient(): PrismaClient {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = new PrismaClient();
  return globalForPrisma.prisma;
}

const perRequest = new WeakMap<object, PrismaClient>();

function currentClient(): PrismaClient {
  const cf = getCloudflareContext();
  if (!cf?.env.DB) return localClient();

  const key = cf.ctx ?? cf.env;
  let client = perRequest.get(key);
  if (!client) {
    const adapter = new PrismaD1(cf.env.DB as ConstructorParameters<typeof PrismaD1>[0]);
    client = new PrismaClient({ adapter });
    perRequest.set(key, client);
  }
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = currentClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
