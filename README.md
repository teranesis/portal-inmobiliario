# Portal Inmobiliario

Portal de venta y arriendo de inmuebles en Colombia (casas, apartamentos, oficinas, locales, bodegas, lotes y fincas), inspirado en metrocuadrado.com. Funciona **en local**, en Windows, dentro de `D:\portal-inmobiliario`.

- **Sitio público:** buscador con filtros, vista en lista y en mapa, detalle del inmueble, perfil del negocio y simulador de crédito.
- **WhatsApp por negocio:** cada inmobiliaria tiene su propio número. El botón abre WhatsApp con un mensaje que incluye el código y el enlace del inmueble, y cada clic queda registrado como *lead*.
- **Dashboard después de iniciar sesión:** métricas, gráfico de leads, publicación de propiedades en 5 pasos (con fotos y mapa), negocios, usuarios, leads exportables a CSV y perfil.

## Tecnologías

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma + SQLite · Auth.js v5 · React Hook Form + Zod · Leaflet + OpenStreetMap.

> Los componentes de interfaz (`src/components/ui`) siguen el estilo de shadcn/ui, pero están escritos a mano para no depender de su CLI.

---

## 1. Requisitos

- **Node.js 20 o superior (LTS).** Compruébalo en PowerShell:

  ```powershell
  node -v
  ```

  Si no lo tienes, descárgalo de https://nodejs.org (versión LTS), instálalo y abre una nueva ventana de PowerShell.

## 2. Instalación (solo la primera vez)

Abre **PowerShell** y ejecuta, uno por uno:

```powershell
# 1. Entrar a la carpeta del proyecto
D:
cd \portal-inmobiliario

# 2. Crear el archivo de configuración
Copy-Item .env.example .env

# 3. Instalar dependencias (tarda unos minutos)
npm install

# 4. Generar el secreto de las sesiones (se guarda en .env.local)
npx auth secret

# 5. Crear la base de datos
npx prisma migrate dev --name init

# 6. Cargar los datos de prueba
npm run seed
```

## 3. Iniciar el portal

```powershell
D:
cd \portal-inmobiliario
npm run dev
```

Abre **http://localhost:3000** en el navegador. Para detenerlo, presiona `Ctrl + C` en PowerShell.

## 4. Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@portal.local` | `Admin123*` |
| Negocio (Inmobiliaria Andina) | `andina@portal.local` | `Negocio123*` |
| Negocio (Antioquia Propiedades) | `antioquia@portal.local` | `Negocio123*` |
| Negocio (Costa Caribe) | `caribe@portal.local` | `Negocio123*` |

Ingresa en **http://localhost:3000/login**. ⚠️ Cambia estas contraseñas desde **Mi perfil** si vas a usar el portal con datos reales.

Los números de WhatsApp de prueba son ficticios. Cámbialos en **Dashboard → Negocios** (admin) o en **Mi perfil** (negocio).

## 5. Roles

| | Administrador | Negocio |
|---|---|---|
| Ver métricas | De todo el portal | Solo las suyas |
| Publicar / editar propiedades | Todas, y asignarlas a cualquier negocio | Solo las suyas |
| Destacar propiedades | ✔ | — |
| Crear y desactivar negocios | ✔ | — |
| Crear usuarios | ✔ | — |
| Editar su WhatsApp | Cualquier negocio | El de su negocio |

Al **desactivar** un negocio, sus propiedades dejan de verse en el portal y sus usuarios no pueden ingresar.

## 6. Comandos útiles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el portal en http://localhost:3000 |
| `npm run seed` | Carga datos de prueba (solo si la base está vacía) |
| `npm run seed:reset` | ⚠️ **Borra todo** y vuelve a cargar los datos de prueba |
| `npm run db:studio` | Abre Prisma Studio para ver y editar la base de datos |
| `npm run build` y `npm start` | Versión optimizada (ver nota sobre fotos abajo) |

## 7. Dónde se guardan los datos

- **Base de datos:** `D:\portal-inmobiliario\prisma\dev.db`
- **Fotos y logos subidos:** `D:\portal-inmobiliario\public\uploads\`

### Copia de seguridad

Detén el portal (`Ctrl + C`) y copia esos dos elementos a otra ubicación:

```powershell
$fecha = Get-Date -Format "yyyy-MM-dd"
New-Item -ItemType Directory -Force "D:\respaldos\portal-$fecha"
Copy-Item D:\portal-inmobiliario\prisma\dev.db "D:\respaldos\portal-$fecha\"
Copy-Item D:\portal-inmobiliario\public\uploads "D:\respaldos\portal-$fecha\uploads" -Recurse
```

Para restaurar, vuelve a copiar `dev.db` a `prisma\` y la carpeta `uploads` a `public\`.

## 8. Notas

- **Disco externo:** si Windows le asigna otra letra al disco (por ejemplo `E:`), solo cambia `D:` por la nueva letra en los comandos. El proyecto no depende de la letra.
- **Fotos en modo producción:** con `npm run dev` las fotos nuevas se ven al instante. Con `npm run build` + `npm start`, Next.js solo sirve los archivos que existían en `public` al compilar, así que para uso local se recomienda `npm run dev`. Antes de publicar en internet, las fotos deberían ir a un almacenamiento como Supabase Storage.
- **Mapas:** usan OpenStreetMap y necesitan conexión a internet para cargar.
- **Contraseñas:** se guardan cifradas con bcrypt (librería `bcryptjs`, que no necesita compilación en Windows).

## 9. Publicación en Cloudflare Workers

El mismo código funciona en local y en Cloudflare. El portal detecta dónde corre:

| | Local (`npm run dev`) | Cloudflare Workers |
|---|---|---|
| Base de datos | SQLite `prisma/dev.db` | D1 `portal-inmobiliario` (binding `DB`) |
| Fotos y logos | `public/uploads/` → `/uploads/...` | Workers KV `portal-inmobiliario-media` (binding `MEDIA`) → `/media/...` |
| Adaptador | — | OpenNext (`@opennextjs/cloudflare`) |

Archivos relacionados: `wrangler.jsonc`, `open-next.config.ts`, `src/lib/cloudflare.ts`, `src/lib/prisma.ts`, `src/lib/uploads.ts`, `src/app/media/[...key]/route.ts` y `prisma/d1-migrations/`.

### Despliegue automático desde GitHub (Workers Builds)

En el panel de Cloudflare → **Workers & Pages** → **Create** → **Import a repository**, elige este repositorio y usa:

- **Project name:** `portal-inmobiliario` (debe coincidir con `name` en `wrangler.jsonc`)
- **Build command:** `npm run cf:tools && npm run cf:build`
- **Deploy command:** `npm run cf:deploy`

Después, en el Worker → **Settings** → **Variables and Secrets**, agrega el secreto **`AUTH_SECRET`** (tipo *Secret*). Cada `git push` a `main` vuelve a publicar el portal.

### Cambios en la base de datos

Si modificas `prisma/schema.prisma`, crea una nueva migración SQL en `prisma/d1-migrations/` (por ejemplo `0002_...sql`) con:

```powershell
npx prisma migrate diff --from-local-d1 --to-schema-datamodel prisma/schema.prisma --script
```

y aplícala con `npm run cf:tools` y luego `npm run cf:migrate` (requiere `npx wrangler login`).

### Notas

- **Plan:** el Worker comprimido pesa ~2,3 MB, por debajo del límite de 3 MB del plan gratuito. El plan gratuito permite 10 ms de CPU por petición. Iniciar sesión (bcrypt) puede superarlo en algunos casos. Si en *Metrics* ves errores *Exceeded CPU*, el plan Workers Paid (US$5/mes) lo resuelve.
- **Fotos:** se guardan en KV, que no requiere tarjeta. Si más adelante activas R2, se puede cambiar el almacenamiento en `src/lib/uploads.ts`.
- **Datos:** la base de D1 empieza solo con el administrador y las amenidades. Los datos de prueba (`npm run seed`) son solo para local.

## Estructura

```
prisma/            esquema, seed y base de datos SQLite
public/uploads/    fotos subidas
public/placeholders/ imágenes de ejemplo del seed
src/
  app/(public)/    inicio, buscar, inmueble/[codigo], negocio/[id], simulador
  app/dashboard/   resumen, propiedades, negocios, usuarios, leads, perfil
  app/login/       inicio de sesión
  app/api/         Auth.js y registro de leads
  actions/         Server Actions (propiedades, negocios, usuarios, auth)
  components/      UI, mapas, tarjetas, formularios del dashboard
  lib/             Prisma, sesión, validaciones Zod, WhatsApp, utilidades
  middleware.ts    protección de /dashboard por rol
```
