import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validations";

// Registra un contacto (clic en WhatsApp o formulario) para las estadísticas del dashboard.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos no válidos" }, { status: 400 });
  }

  const { propertyId, source, name, phone, message } = parsed.data;
  if (source === "FORMULARIO" && (!name || !phone)) {
    return NextResponse.json({ error: "Ingresa tu nombre y teléfono." }, { status: 400 });
  }

  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "PUBLICADA", business: { active: true } },
    select: { id: true, businessId: true },
  });
  if (!property) return NextResponse.json({ error: "Inmueble no disponible" }, { status: 404 });

  await prisma.lead.create({
    data: {
      propertyId: property.id,
      businessId: property.businessId,
      source,
      name: name || null,
      phone: phone || null,
      message: message || null,
    },
  });

  return NextResponse.json({ ok: true });
}
