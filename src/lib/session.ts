import "server-only";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { auth } from "@/auth";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "NEGOCIO";
  businessId: string | null;
};

/** Usuario actual o redirección a /login. Usar en páginas y acciones del dashboard. */
export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user as SessionUser;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

export function isAdmin(user: SessionUser) {
  return user.role === "ADMIN";
}

/** Filtro de propiedades según el rol: el ADMIN ve todo, el NEGOCIO solo las suyas. */
export function propertyScope(user: SessionUser): Prisma.PropertyWhereInput {
  if (isAdmin(user)) return {};
  return { businessId: user.businessId ?? "__sin-negocio__" };
}

export function leadScope(user: SessionUser): Prisma.LeadWhereInput {
  if (isAdmin(user)) return {};
  return { businessId: user.businessId ?? "__sin-negocio__" };
}
