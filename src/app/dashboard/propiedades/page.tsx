import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isAdmin, propertyScope, requireUser } from "@/lib/session";
import { PLACEHOLDER_IMAGE, PROPERTY_TYPES, STATUSES, STATUS_LABELS, TYPE_LABELS, OPERATION_LABELS } from "@/lib/constants";
import { formatCOP, sp, toInt } from "@/lib/utils";
import { Badge, Card, EmptyState, PageHeader, STATUS_TONES } from "@/components/ui/misc";
import { buttonClasses } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Pagination } from "@/components/pagination";
import { PropertyRowActions } from "@/components/dashboard/property-row-actions";

export const metadata = { title: "Propiedades" };

const PER_PAGE = 15;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = sp(params.q)?.trim();
  const status = sp(params.estado);
  const type = sp(params.tipo);
  const page = Math.max(1, toInt(sp(params.pagina)) ?? 1);

  const where: Prisma.PropertyWhereInput = {
    ...propertyScope(user),
    ...(status && { status }),
    ...(type && { type }),
    ...(q && {
      OR: [{ title: { contains: q } }, { code: { contains: q.toUpperCase() } }, { neighborhood: { contains: q } }, { city: { contains: q } }],
    }),
  };

  const [total, properties] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        images: { where: { isCover: true }, take: 1 },
        business: { select: { name: true } },
        _count: { select: { leads: true } },
      },
    }),
  ]);

  const admin = isAdmin(user);

  return (
    <div>
      <PageHeader
        title="Propiedades"
        description={`${total} ${total === 1 ? "propiedad" : "propiedades"}`}
        actions={
          <Link href="/dashboard/propiedades/nueva" className={buttonClasses("primary")}>
            + Nueva propiedad
          </Link>
        }
      />

      <Card className="mb-4 p-4">
        <form className="grid gap-3 sm:grid-cols-4" method="GET">
          <Input name="q" defaultValue={q} placeholder="Buscar por título, código, barrio o ciudad" className="sm:col-span-2" />
          <Select name="estado" defaultValue={status ?? ""}>
            <option value="">Todos los estados</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
          <div className="flex gap-2">
            <Select name="tipo" defaultValue={type ?? ""}>
              <option value="">Todos los tipos</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
            <button className={buttonClasses("secondary")}>Filtrar</button>
          </div>
        </form>
      </Card>

      {properties.length === 0 ? (
        <EmptyState
          title="No hay propiedades"
          description={q || status || type ? "Prueba con otros filtros." : "Publica tu primera propiedad."}
          action={
            <Link href="/dashboard/propiedades/nueva" className={buttonClasses("primary")}>
              + Nueva propiedad
            </Link>
          }
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Propiedad</th>
                <th className="px-4 py-3">Precio</th>
                <th className="px-4 py-3">Estado</th>
                {admin && <th className="px-4 py-3">Negocio</th>}
                <th className="px-4 py-3 text-center">Leads</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]?.url ?? PLACEHOLDER_IMAGE}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/dashboard/propiedades/${p.id}/editar`}
                          className="line-clamp-1 font-medium text-slate-900 hover:text-brand-700"
                        >
                          {p.featured && <Star className="mr-1 inline h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                          {p.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.code} · {TYPE_LABELS[p.type as keyof typeof TYPE_LABELS]} en{" "}
                          {OPERATION_LABELS[p.operation as keyof typeof OPERATION_LABELS].toLowerCase()} · {p.neighborhood},{" "}
                          {p.city}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{formatCOP(p.price)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={STATUS_TONES[p.status]}>{STATUS_LABELS[p.status as keyof typeof STATUS_LABELS]}</Badge>
                  </td>
                  {admin && <td className="px-4 py-3 text-slate-600">{p.business.name}</td>}
                  <td className="px-4 py-3 text-center">{p._count.leads}</td>
                  <td className="px-4 py-3">
                    <PropertyRowActions
                      id={p.id}
                      code={p.code}
                      status={p.status}
                      featured={p.featured}
                      isAdmin={admin}
                    />
                  </td>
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
