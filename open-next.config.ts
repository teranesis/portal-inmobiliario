// Configuración del adaptador OpenNext para Cloudflare Workers.
// Solo se usa al compilar para Cloudflare (npm run cf:build).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig();
