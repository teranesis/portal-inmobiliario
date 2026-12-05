import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  Bath,
  BedDouble,
  Building,
  CalendarClock,
  Car,
  Check,
  Layers,
  MapPin,
  Phone,
  Ruler,
  Store,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cardInclude, publicWhere } from "@/lib/queries";
import { OPERATION_LABELS, PLACEHOLDER_IMAGE, TYPE_LABELS } from "@/lib/constants";
import { formatCOP, formatNumber } from "@/lib/utils";
import { formatWhatsapp } from "@/lib/whatsapp";
import { Gallery } from "@/components/property/gallery";
import { WhatsAppButton } from "@/components/property/whatsapp-button";
import { ContactForm } from "@/components/property/contact-form";
import { PropertyGrid } from "@/components/property/property-card";
import { SingleLocationMap } from "@/components/map";

type Props = { params: Promise<{ codigo: string }> };

const getProperty = cache(async (code: string) =>
  prisma.property.findFirst({
    where: { ...publicWhere, code: decodeURIComponent(code).toUpperCase() },
    include: {
      images: { orderBy: [{ isCover: "desc" }, { order: "asc" }] },
      amenities: { orderBy: { name: "asc" } },
      business: true,
    },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProperty((await params).codigo);
  if (!p) return { title: "Inmueble no encontrado" };
  return {
    title: `${p.title} · ${formatCOP(p.price)}`,
    description: p.description.slice(0, 160),
    openGraph: { images: p.images[0]?.url ? [p.images[0].url] : [] },
  };
}

export default async function PropertyPage({ params }: Props) {
  const p = await getProperty((await params).codigo);
  if (!p) notFound();

  const similar = await prisma.property.findMany({
    where: { ...publicWhere, id: { not: p.id }, city: p.city, operation: p.operation, type: p.type },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  const type = TYPE_LABELS[p.type as keyof typeof TYPE_LABELS] ?? p.type;
  const operation = OPERATION_LABELS[p.operation as keyof typeof OPERATION_LABELS] ?? p.operation;
  const images = p.images.length ? p.images.map((i) => i.url) : [PLACEHOLDER_IMAGE];

  const specs = [
    { icon: Ruler, label: "Área construida", value: p.builtArea ? `${formatNumber(p.builtArea, 2)} m²` : null },
    { icon: Ruler, label: "Área privada", value: p.privateArea ? `${formatNumber(p.privateArea, 2)} m²` : null },
    { icon: BedDouble, label: "Habitaciones", value: p.bedrooms || null },
    { icon: Bath, label: "Baños", value: p.bathrooms || null },
    { icon: Car, label: "Parqueaderos", value: p.parking || null },
    { icon: Layers, label: "Estrato", value: p.stratum },
    { icon: Building, label: "Piso", value: p.floor },
    { icon: CalendarClock, label: "Antigüedad", value: p.age != null ? `${p.age} años` : null },
  ].filter((s) => s.value != null && s.value !== "");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-700">Inicio</Link> /{" "}
        <Link href={`/buscar?operacion=${p.operation}`} className="hover:text-brand-700">{operation}</Link> /{" "}
        <Link href={`/buscar?operacion=${p.operation}&ciudad=${encodeURIComponent(p.city)}`} className="hover:text-brand-700">{p.city}</Link> /{" "}
        <span className="text-slate-700">{p.code}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-8">
          <Gallery images={images} title={p.title} />

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              {type} en {operation.toLowerCase()} · Código {p.code}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{p.title}</h1>
            <p className="mt-2 flex items-center gap-1 text-slate-600">
              <MapPin className="h-4 w-4" /> {p.neighborhood}, {p.city}
            </p>
          </div>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
                <s.icon className="h-5 w-5 text-brand-600" />
                <p className="mt-2 text-lg font-semibold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            ))}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">Descripción</h2>
            <p className="whitespace-pre-line leading-relaxed text-slate-700">{p.description}</p>
          </section>

          {p.amenities.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold text-slate-900">Amenidades</h2>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {p.amenities.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 text-slate-700">
                    <Check className="h-4 w-4 text-green-600" /> {a.name}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.latitude != null && p.longitude != null && (
            <section>
              <h2 className="mb-3 text-xl font-bold text-slate-900">Ubicación</h2>
              <SingleLocationMap lat={p.latitude} lng={p.longitude} />
              <p className="mt-2 text-xs text-slate-500">La ubicación es aproximada.</p>
            </section>
          )}
        </div>

        {/* Columna de contacto */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{p.operation === "ARRIENDO" ? "Canon mensual" : "Precio de venta"}</p>
            <p className="text-3xl font-bold text-slate-900">{formatCOP(p.price)}</p>
            {p.adminFee ? <p className="text-sm text-slate-500">+ {formatCOP(p.adminFee)} de administración</p> : null}
            {p.builtArea && p.operation === "VENTA" ? (
              <p className="mt-1 text-xs text-slate-500">{formatCOP(p.price / p.builtArea)} por m²</p>
            ) : null}

            <WhatsAppButton
              propertyId={p.id}
              code={p.code}
              title={p.title}
              whatsapp={p.business.whatsapp}
              size="lg"
              className="mt-4 w-full"
            />
            {p.operation === "VENTA" && (
              <Link
                href={`/simulador?valor=${Math.round(p.price)}`}
                className="mt-2 block text-center text-sm font-medium text-brand-700 hover:underline"
              >
                Simular crédito para este inmueble
              </Link>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <Link href={`/negocio/${p.business.id}`} className="flex items-center gap-3">
              {p.business.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.business.logo} alt={p.business.name} className="h-14 w-14 rounded-lg border object-contain p-1" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Store className="h-6 w-6" />
                </div>
              )}
              <div>
                <p className="text-xs text-slate-500">Publicado por</p>
                <p className="font-semibold text-slate-900 hover:text-brand-700">{p.business.name}</p>
              </div>
            </Link>
            <div className="mt-3 space-y-1 text-sm text-slate-600">
              <p>WhatsApp: {formatWhatsapp(p.business.whatsapp)}</p>
              {p.business.phone && (
                <p className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {p.business.phone}
                </p>
              )}
            </div>
            <h3 className="mb-2 mt-5 font-semibold text-slate-900">¿Prefieres que te contacten?</h3>
            <ContactForm propertyId={p.id} code={p.code} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Inmuebles similares</h2>
          <PropertyGrid properties={similar} />
        </section>
      )}
    </div>
  );
}
