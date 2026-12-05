import Link from "next/link";
import { CheckCircle2, FileEdit, Home, MessageCircle, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { leadScope, propertyScope, requireUser } from "@/lib/session";
import { Card, EmptyState, PageHeader } from "@/components/ui/misc";
import { buttonClasses } from "@/components/ui/button";
import { LeadsChart } from "@/components/dashboard/leads-chart";
import { formatCOP } from "@/lib/utils";

export const metadata = { title: "Resumen" };

const DAYS = 30;

function bogotaDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(date); // YYYY-MM-DD
}

export default async function DashboardHome() {
  const user = await requireUser();
  const pScope = propertyScope(user);
  const lScope = leadScope(user);
  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

  const [total, published, drafts, sold, leads, top] = await Promise.all([
    prisma.property.count({ where: pScope }),
    prisma.property.count({ where: { ...pScope, status: "PUBLICADA" } }),
    prisma.property.count({ where: { ...pScope, status: "BORRADOR" } }),
    prisma.property.count({ where: { ...pScope, status: "VENDIDA" } }),
    prisma.lead.findMany({ where: { ...lScope, createdAt: { gte: since } }, select: { createdAt: true, source: true } }),
    prisma.lead.groupBy({
      by: ["propertyId"],
      where: { ...lScope, createdAt: { gte: since } },
      _count: { propertyId: true },
      orderBy: { _count: { propertyId: "desc" } },
      take: 5,
    }),
  ]);

  // Serie diaria de leads (últimos 30 días, hora de Colombia)
  const counts = new Map<string, number>();
  for (const l of leads) counts.set(bogotaDay(l.createdAt), (counts.get(bogotaDay(l.createdAt)) ?? 0) + 1);
  const series = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(Date.now() - (DAYS - 1 - i) * 24 * 60 * 60 * 1000);
    const key = bogotaDay(d);
    return { date: key, count: counts.get(key) ?? 0 };
  });
  const whatsappLeads = leads.filter((l) => l.source === "WHATSAPP").length;

  const topProperties = top.length
    ? await prisma.property.findMany({
        where: { id: { in: top.map((t) => t.propertyId) } },
        select: { id: true, code: true, title: true, price: true, city: true, business: { select: { name: true } } },
      })
    : [];
  const topRows = top
    .map((t) => ({ count: t._count.propertyId, property: topProperties.find((p) => p.id === t.propertyId) }))
    .filter((r) => r.property);

  const stats = [
    { label: "Total propiedades", value: total, icon: Home, color: "text-brand-600 bg-brand-50" },
    { label: "Publicadas", value: published, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "En borrador", value: drafts, icon: FileEdit, color: "text-slate-600 bg-slate-100" },
    { label: "Vendidas / arrendadas", value: sold, icon: Tag, color: "text-purple-600 bg-purple-50" },
    { label: `Leads WhatsApp (${DAYS} días)`, value: whatsappLeads, icon: MessageCircle, color: "text-whatsapp-dark bg-green-50" },
  ];

  return (
    <div>
      <PageHeader
        title={`Hola, ${user.name?.split(" ")[0] ?? ""} 👋`}
        description={user.role === "ADMIN" ? "Resumen de todo el portal" : "Resumen de tu negocio"}
        actions={
          <Link href="/dashboard/propiedades/nueva" className={buttonClasses("primary")}>
            + Publicar propiedad
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-4">
            <div className={`rounded-lg p-3 ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <h2 className="font-semibold text-slate-900">Leads por día</h2>
          <p className="mb-4 text-xs text-slate-500">
            Contactos por WhatsApp y formulario en los últimos {DAYS} días · total {leads.length}
          </p>
          <LeadsChart data={series} />
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Propiedades con más contactos</h2>
          {topRows.length === 0 ? (
            <EmptyState title="Aún no hay contactos" description="Cuando alguien escriba por WhatsApp aparecerá aquí." />
          ) : (
            <ol className="space-y-3">
              {topRows.map(({ count, property }, i) => (
                <li key={property!.id} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/propiedades/${property!.id}/editar`}
                      className="line-clamp-1 text-sm font-medium text-slate-800 hover:text-brand-700"
                    >
                      {property!.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {property!.code} · {property!.city} · {formatCOP(property!.price)}
                      {user.role === "ADMIN" && ` · ${property!.business.name}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{count}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
