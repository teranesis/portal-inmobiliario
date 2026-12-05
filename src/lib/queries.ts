import "server-only";
import type { Prisma } from "@prisma/client";

/** Solo propiedades publicadas de negocios activos son visibles en el portal. */
export const publicWhere: Prisma.PropertyWhereInput = { status: "PUBLICADA", business: { active: true } };

/** Datos necesarios para pintar una tarjeta de propiedad. */
export const cardInclude = {
  images: { orderBy: [{ isCover: "desc" }, { order: "asc" }], take: 1 },
  business: { select: { id: true, name: true, whatsapp: true, logo: true } },
} satisfies Prisma.PropertyInclude;

export type CardProperty = Prisma.PropertyGetPayload<{ include: typeof cardInclude }>;
