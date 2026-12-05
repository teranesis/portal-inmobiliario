import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { List, Map as MapIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cardInclude, publicWhere } from "@/lib/queries";
import { OPERATION_LABELS, PAGE_SIZE, PLACEHOLDER_IMAGE, TYPE_LABELS } from "@/lib/constants";
import { cn, sp, toInt } from "@/lib/utils";
import { PropertyGrid } from "@/components/property/property-card";
import { Pagination } from "@/components/pagination";
import { SearchFilters } from "@/components/search/search-filters";
import { SortSelect } from "@/components/search/sort-select";
import { PropertiesMap } from "@/components/map";
import { EmptyState } from "@/components/ui/misc";

type Params = Record<string, string | string[] | undefined>;

function buildTitle(params: Params) {
  const type = sp(params.tipo) as keyof typeof TYPE_LABELS | undefined;
  const op = sp(params.operacion) as keyof typeof OPERATION_LABELS | undefined;
  const city = sp(params.ciudad);
  let t = type ? `${TYPE_LABELS[type] ?? "Inmuebles"}s` : "Inmuebles";
  if (type === "LOCAL") t = "Locales";
  if (op) t += ` en ${OPERATION_LABELS[op]?.toLowerCase()}`;
  if (city) t += ` en ${city}`;
  return t;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  return { title: buildTitle(await searchParams) };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const view = sp(params.vista) === "mapa" ? "mapa" : "lista";
  const page = Math.max(1, toInt(sp(params.pagina)) ?? 1);
  const order = sp(params.orden) ?? "recientes";

  const priceMin = toInt(sp(params.precioMin));
  const priceMax = toInt(sp(params.precioMax));
  const areaMin = toInt(sp(params.areaMin));
  const areaMax = toInt(sp(params.areaMax));
  const barrio = sp(params.barrio)?.trim();

  const where: Prisma.PropertyWhereInput = {
    ...publicWhere,
    ...(sp(params.operacion) && { operation: sp(params.operacion) }),
    ...(sp(params.tipo) && { type: sp(params.tipo) }),
    ...(sp(params.ciudad) && { city: sp(params.ciudad) }),
    ...(barrio && { neighborhood: { contains: barrio } }),
    ...((priceMin || priceMax) && { price: { ...(priceMin && { gte: priceMin }), ...(priceMax && { lte: priceMax }) } }),
    ...((areaMin || areaMax) && { builtArea: { ...(areaMin && { gte: areaMin }), ...(areaMax && { lte: areaMax }) } }),
    ...(toInt(sp(params.habitaciones)) && { bedrooms: { gte: toInt(sp(params.habitaciones)) } }),
    ...(toInt(sp(params.banos)) && { bathrooms: { gte: toInt(sp(params.banos)) } }),
    ...(toInt(sp(params.estrato)) && { stratum: toInt(sp(params.estrato)) }),
  };

  const orderBy: Prisma.PropertyOrderByWithRelationInput[] =
    order === "precio_asc"
      ? [{ price: "asc" }]
      : order === "precio_desc"
        ? [{ price: "desc" }]
        : order === "area"
          ? [{ builtArea: "desc" }]
          : [{ featured: "desc" }, { createdAt: "desc" }];

  const total = await prisma.property.count({ where });

  const viewHref = (v: "lista" | "mapa") => {
    const qs = new URLSearchParams();
    for (const [k, val] of Object.entries(params)) {
      if (k === "vista" || k === "pagina" || typeof val !== "string" || !val) continue;
      qs.set(k, val);
    }
    if (v === "mapa") qs.set("vista", "mapa");
    return `/buscar?${qs}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{buildTitle(params)}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {total} {total === 1 ? "resultado" : "resultados"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SortSelect value={order} />
          <div className="flex rounded-lg border border-slate-300 bg-white p-0.5">
            <Link
              href={viewHref("lista")}
              className={cn("flex items-center gap-1 rounded-md px-3 py-1.5 text-sm", view === "lista" ? "bg-brand-600 text-white" : "text-slate-600")}
            >
              <List className="h-4 w-4" /> Lista
            </Link>
            <Link
              href={viewHref("mapa")}
              className={cn("flex items-center gap-1 rounded-md px-3 py-1.5 text-sm", view === "mapa" ? "bg-brand-600 text-white" : "text-slate-600")}
            >
              <MapIcon className="h-4 w-4" /> Mapa
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <SearchFilters params={params} />
        </aside>

        <section>
          {total === 0 ? (
            <EmptyState
              title="No encontramos inmuebles con esos filtros"
              description="Prueba ampliando el rango de precio o quitando algunos filtros."
              action={
                <Link href="/buscar" className="text-sm font-medium text-brand-700 hover:underline">
                  Limpiar filtros
                </Link>
              }
            />
          ) : view === "mapa" ? (
            <MapResults where={where} total={total} />
          ) : (
            <>
              <PropertyGrid
                properties={await prisma.property.findMany({
                  where,
                  orderBy,
                  include: cardInclude,
                  skip: (page - 1) * PAGE_SIZE,
                  take: PAGE_SIZE,
                })}
              />
              <Pagination page={page} total={total} perPage={PAGE_SIZE} params={params} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

async function MapResults({ where, total }: { where: Prisma.PropertyWhereInput; total: number }) {
  const properties = await prisma.property.findMany({
    where: { ...where, latitude: { not: null }, longitude: { not: null } },
    include: { images: { orderBy: [{ isCover: "desc" }, { order: "asc" }], take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  return (
    <div>
      <PropertiesMap
        properties={properties.map((p) => ({
          id: p.id,
          code: p.code,
          title: p.title,
          price: p.price,
          latitude: p.latitude!,
          longitude: p.longitude!,
          image: p.images[0]?.url ?? PLACEHOLDER_IMAGE,
          city: p.city,
          neighborhood: p.neighborhood,
        }))}
      />
      {properties.length < total && (
        <p className="mt-2 text-xs text-slate-500">
          {total - properties.length} inmueble(s) no tienen ubicación en el mapa. Cámbiate a la vista de lista para verlos todos.
        </p>
      )}
    </div>
  );
}
