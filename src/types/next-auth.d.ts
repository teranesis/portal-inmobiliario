import type { DefaultSession } from "next-auth";

type AppRole = "ADMIN" | "NEGOCIO";

declare module "next-auth" {
  interface User {
    role?: AppRole;
    businessId?: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: AppRole;
      businessId: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: AppRole;
    businessId?: string | null;
  }
}
