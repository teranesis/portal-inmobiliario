import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isAdmin, leadScope, requireUser } from "@/lib/session";
import { formatDate, sp, toInt } from "@/lib/utils";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/misc";
import { buttonClasses } from "@/components/ui/button";
import { Select } from "@/components/ui/form-controls";
import { Pagination } from "@/components/pagination";

export const metadata = { title: "Leads" };

const PER_PAGE = 25;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const source = sp(params.origen);
  const days = toInt(sp(params.dias));
  const page = Math.max(1, toInt(sp(params.pagina)) ?? 1);

  const where: Prisma.LeadWhereInput = {
    ...leadScope(user),
    ...(source && { source }),
    ...(days && { createdAt: { gte: new Date(Date.now() - days * 86400000) } }),
  };

  const [total, leads] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        property: { select: { id: true, code: true, title: true } },
        business: { select: { name: true } },
      },
    }),
  ]);

  const exportQs = new URLSearchParams();
  if (source) exportQs.set("origen", source);
  if (days) exportQs.set("dias", String(days));

  return (
    <div>
      <PageHeader
        title="Leads"
        description={`${total} contactos recibidos`}
        actions={
          <a href={`/dashboard/leads/export?${exportQs}`} className={buttonClasses("outline")}>
            <Download className="h-4 w-4" /> Exportar CSV
          </a>
        }
      />

      <Card className="mb-4 p-4">
        <form method="GET" className="flex flex-wrap gap-3">
          <Select name="origen" defaultValue={source ?? ""} className="w-48">
            <option value="">Todos los orígenes</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="FORMULARIO">Formulario</option>
          </Select>
          <Select name="dias" defaultValue={days ? String(days) : ""} className="w-48">
            <option value="">Todo el tiempo</option>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
          </Select>
          <button className={buttonClasses("secondary")}>Filtrar</button>
        </form>
      </Card>

      {leads.length === 0 ? (
        <EmptyState title="Sin leads" description="Cuando un visitante contacte por WhatsApp o por el formulario aparecerá aquí." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Origen</th>
                <th className="px-4 py-3">Propiedad</th>
                {isAdmin(user) && <th className="px-4 py-3">Negocio</th>}
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Mensaje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((l) => (
                <tr key={l.id} className="align-top hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(l.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={l.source === "WHATSAPP" ? "green" : "blue"}>
                      {l.source === "WHATSAPP" ? "WhatsApp" : "Formulario"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/propiedades/${l.property.id}/editar`} className="font-medium text-slate-900 hover:text-brand-700">
                      {l.property.code}
                    </Link>
                    <p className="line-clamp-1 text-xs text-slate-500">{l.property.title}</p>
                  </td>
                  {isAdmin(user) && <td className="px-4 py-3 text-slate-600">{l.business.name}</td>}
                  <td className="px-4 py-3 text-slate-600">
                    {l.name || l.phone ? (
                      <>
                        <p>{l.name}</p>
                        <p className="text-xs">{l.phone}</p>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">Clic en WhatsApp</span>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-slate-600">{l.message ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Pagination page={page} total={total} perPage={PER_PAGE} params={params} />
    </div>
  );
}
