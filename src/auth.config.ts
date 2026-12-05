import type { NextAuthConfig } from "next-auth";

// Configuración compatible con el middleware (sin Prisma ni bcrypt).
// Los proveedores se agregan en src/auth.ts.
const ADMIN_ONLY = ["/dashboard/negocios", "/dashboard/usuarios"];

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const path = nextUrl.pathname;

      if (path.startsWith("/dashboard")) {
        if (!isLoggedIn) return false; // redirige a /login
        const isAdmin = auth?.user?.role === "ADMIN";
        if (!isAdmin && ADMIN_ONLY.some((p) => path.startsWith(p))) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      if (path === "/login" && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.businessId = user.businessId ?? null;
      }
      if (trigger === "update" && session?.user?.name) token.name = session.user.name;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = (token.role as "ADMIN" | "NEGOCIO") ?? "NEGOCIO";
      session.user.businessId = (token.businessId as string | null) ?? null;
      return session;
    },
  },
} satisfies NextAuthConfig;
