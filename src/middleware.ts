import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    // Las Server Actions (encabezado next-action) validan la sesión por su cuenta;
    // se excluyen aquí para no limitar el tamaño de las fotos subidas.
    { source: "/dashboard/:path*", missing: [{ type: "header", key: "next-action" }] },
    "/dashboard",
    "/login",
  ],
};
