import Link from "next/link";
import { Building, Building2, Calculator, Home, Map, MessageCircle, Store, Trees, Warehouse } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cardInclude, publicWhere } from "@/lib/queries";
import { CITIES } from "@/lib/constants";
import { HeroSearch } from "@/components/search/hero-search";
import { PropertyGrid } from "@/components/property/property-card";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const TYPE_SHORTCUTS = [
  { type: "APARTAMENTO", label: "Apartamentos", icon: Building },
  { type: "CASA", label: "Casas", icon: Home },
  { type: "OFICINA", label: "Oficinas", icon: Building2 },
  { type: "LOCAL", label: "Locales", icon: Store },
  { type: "BODEGA", label: "Bodegas", icon: Warehouse },
  { type: "FINCA", label: "Fincas", icon: Trees },
];

export default async function HomePage() {
  const [featured, latest, cityCounts] = await Promise.all([
    prisma.property.findMany({ where: { ...publicWhere, featured: true }, include: cardInclude, orderBy: { updatedAt: "desc" }, take: 6 }),
    prisma.property.findMany({ where: publicWhere, include: cardInclude, orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.property.groupBy({ by: ["city"], where: publicWhere, _count: { city: true } }),
  ]);
  const countByCity = new globalThis.Map(cityCounts.map((c) => [c.city, c._count.city]));
  const topCities = CITIES.filter((c) => countByCity.get(c.name)).slice(0, 5);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900">
        <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
          <h1 className="text-center text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Encuentra el inmueble ideal en Colombia
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-brand-100">
            Casas, apartamentos, oficinas, locales, bodegas, lotes y fincas en venta y arriendo. Habla directo con el
            anunciante por WhatsApp.
          </p>
          <div className="mt-10">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* Tipos */}
      <section className="mx-auto -mt-0 max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {TYPE_SHORTCUTS.map((t) => (
            <Link
              key={t.type}
              href={`/buscar?tipo=${t.type}`}
              className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700"
            >
              <t.icon className="h-7 w-7 text-brand-600" />
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Inmuebles destacados</h2>
          </div>
          <PropertyGrid properties={featured} />
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Publicados recientemente</h2>
          <Link href="/buscar" className="text-sm font-medium text-brand-700 hover:underline">
            Ver todos →
          </Link>
        </div>
        {latest.length ? (
          <PropertyGrid properties={latest} />
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Aún no hay inmuebles publicados. Ingresa al panel y publica el primero.
          </p>
        )}
      </section>

      {topCities.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Busca por ciudad</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {topCities.map((c) => (
              <Link
                key={c.name}
                href={`/buscar?ciudad=${encodeURIComponent(c.name)}`}
                className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-5 text-white shadow transition hover:from-brand-700 hover:to-brand-900"
              >
                <p className="text-lg font-bold">{c.name}</p>
                <p className="text-sm text-slate-300">{countByCity.get(c.name)} inmuebles</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Beneficios */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <MessageCircle className="h-8 w-8 text-whatsapp" />
            <h3 className="mt-3 font-semibold text-slate-900">Contacto directo por WhatsApp</h3>
            <p className="mt-1 text-sm text-slate-600">Escríbele al anunciante con un clic, con el código del inmueble incluido.</p>
          </div>
          <Link href="/buscar?vista=mapa" className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 hover:ring-brand-300">
            <Map className="h-8 w-8 text-brand-600" />
            <h3 className="mt-3 font-semibold text-slate-900">Busca en el mapa</h3>
            <p className="mt-1 text-sm text-slate-600">Recorre los barrios de tu ciudad y encuentra inmuebles cerca de donde quieres vivir.</p>
          </Link>
          <Link href="/simulador" className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 hover:ring-brand-300">
            <Calculator className="h-8 w-8 text-brand-600" />
            <h3 className="mt-3 font-semibold text-slate-900">Simula tu crédito</h3>
            <p className="mt-1 text-sm text-slate-600">Calcula la cuota mensual aproximada de tu crédito hipotecario.</p>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-brand-600 px-8 py-10 text-white sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold">¿Tienes una inmobiliaria?</h2>
            <p className="mt-1 text-brand-100">Publica tus inmuebles y recibe los contactos en tu WhatsApp.</p>
          </div>
          <Link href="/login" className={buttonClasses("outline", "lg", "border-white bg-white text-brand-700 hover:bg-brand-50")}>
            Publicar inmueble
          </Link>
        </div>
      </section>
    </>
  );
}
