import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Protege /dashboard según la sesión y el rol.
 *
 * Lee el token de sesión directamente con getToken en cada petición. Así funciona
 * igual en local y en Cloudflare Workers, donde AUTH_SECRET solo está disponible
 * durante la petición (no cuando se carga el módulo).
 * Las páginas y acciones del dashboard vuelven a validar la sesión en el servidor.
 */
const ADMIN_ONLY = ["/dashboard/negocios", "/dashboard/usuarios"];

export default async function middleware(req: NextRequest) {
  const secureCookie = req.nextUrl.protocol === "https:";
  const cookieName = secureCookie ? "__Secure-authjs.session-token" : "authjs.session-token";
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie,
    cookieName,
    salt: cookieName,
  }).catch(() => null);

  const path = req.nextUrl.pathname;
  const isLoggedIn = !!token;

  if (path.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      const login = new URL("/login", req.nextUrl);
      login.searchParams.set("callbackUrl", req.nextUrl.href);
      return NextResponse.redirect(login);
    }
    if (token.role !== "ADMIN" && ADMIN_ONLY.some((p) => path.startsWith(p))) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }
  }

  if (path === "/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Las Server Actions (encabezado next-action) validan la sesión por su cuenta;
    // se excluyen aquí para no limitar el tamaño de las fotos subidas.
    { source: "/dashboard/:path*", missing: [{ type: "header", key: "next-action" }] },
    "/dashboard",
    "/login",
  ],
};
