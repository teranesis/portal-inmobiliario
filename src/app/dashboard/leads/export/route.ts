import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadScope, type SessionUser } from "@/lib/session";

function csvCell(value: unknown) {
  const s = value == null ? "" : String(value);
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const user = session.user as SessionUser;

  const url = new URL(request.url);
  const source = url.searchParams.get("origen");
  const days = Number(url.searchParams.get("dias")) || 0;

  const where: Prisma.LeadWhereInput = {
    ...leadScope(user),
    ...(source && { source }),
    ...(days > 0 && { createdAt: { gte: new Date(Date.now() - days * 86400000) } }),
  };

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { property: { select: { code: true, title: true } }, business: { select: { name: true } } },
  });

  const header = ["Fecha", "Origen", "Código", "Propiedad", "Negocio", "Nombre", "Teléfono", "Mensaje"];
  const rows = leads.map((l) => [
    new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short", timeZone: "America/Bogota" }).format(l.createdAt),
    l.source === "WHATSAPP" ? "WhatsApp" : "Formulario",
    l.property.code,
    l.property.title,
    l.business.name,
    l.name,
    l.phone,
    l.message,
  ]);

  // BOM + punto y coma: Excel en español lo abre correctamente con tildes
  const csv = "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${date}.csv"`,
    },
  });
}
