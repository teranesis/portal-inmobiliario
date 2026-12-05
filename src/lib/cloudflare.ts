/**
 * Acceso a los recursos de Cloudflare (D1 y KV) cuando el portal corre en Workers.
 *
 * El adaptador OpenNext guarda el contexto de cada petición en `globalThis`
 * bajo este símbolo (es lo mismo que hace `getCloudflareContext()`). Leerlo
 * directamente evita depender de @opennextjs/cloudflare en el código, así
 * `npm run dev` en local sigue funcionando igual, con SQLite y fotos en disco.
 */

/** Subconjunto de la API de Workers KV que usa el portal. */
export interface MediaKV {
  put(key: string, value: ArrayBuffer, options?: { metadata?: Record<string, string> }): Promise<void>;
  getWithMetadata<M = Record<string, string>>(
    key: string,
    options: { type: "arrayBuffer" },
  ): Promise<{ value: ArrayBuffer | null; metadata: M | null }>;
  get(key: string, options: { type: "arrayBuffer" }): Promise<ArrayBuffer | null>;
  delete(key: string): Promise<void>;
}

export type CloudflareEnv = {
  /** Base de datos D1 (binding "DB" en wrangler.jsonc) */
  DB?: unknown;
  /** Fotos y logos (binding "MEDIA" en wrangler.jsonc) */
  MEDIA?: MediaKV;
};

type CloudflareContext = { env: CloudflareEnv; ctx?: object };

const CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

/** Contexto de Cloudflare de la petición actual, o null en local. */
export function getCloudflareContext(): CloudflareContext | null {
  const ctx = (globalThis as Record<symbol, unknown>)[CONTEXT_SYMBOL] as CloudflareContext | undefined;
  return ctx?.env ? ctx : null;
}

export function isCloudflare() {
  return getCloudflareContext() !== null;
}
