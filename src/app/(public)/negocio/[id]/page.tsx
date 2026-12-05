import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { cardInclude } from "@/lib/queries";
import { formatWhatsapp } from "@/lib/whatsapp";
import { PropertyGrid } from "@/components/property/property-card";
import { EmptyState } from "@/components/ui/misc";
import { buttonClasses } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

async function getBusiness(id: string) {
  return prisma.business.findFirst({ where: { id, active: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBusiness((await params).id);
  return { title: b ? `${b.name} — Inmuebles` : "Negocio no encontrado" };
}

export default async function BusinessPage({ params }: Props) {
  const { id } = await params;
  const business = await getBusiness(id);
  if (!business) notFound();

  const properties = await prisma.property.findMany({
    where: { businessId: business.id, status: "PUBLICADA" },
    include: cardInclude,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-10 flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        {business.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={business.logo} alt={business.name} className="h-24 w-24 rounded-xl border object-contain p-2" />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Store className="h-10 w-10" />
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">{business.name}</h1>
          {business.description && <p className="mt-1 max-w-3xl text-slate-600">{business.description}</p>}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
            {business.city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {business.address ? `${business.address}, ` : ""}
                {business.city}
              </span>
            )}
            {business.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-4 w-4" /> {business.phone}
              </span>
            )}
            {business.email && (
              <a href={`mailto:${business.email}`} className="flex items-center gap-1 hover:text-brand-700">
                <Mail className="h-4 w-4" /> {business.email}
              </a>
            )}
          </div>
        </div>
        <a
          href={`https://wa.me/${business.whatsapp}?text=${encodeURIComponent(`Hola ${business.name}, vi sus inmuebles en el portal y quiero más información.`)}`}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses("whatsapp", "lg")}
        >
          <MessageCircle className="h-5 w-5" /> {formatWhatsapp(business.whatsapp)}
        </a>
      </div>

      <h2 className="mb-6 text-xl font-bold text-slate-900">
        {properties.length} {properties.length === 1 ? "inmueble publicado" : "inmuebles publicados"}
      </h2>
      {properties.length ? (
        <PropertyGrid properties={properties} />
      ) : (
        <EmptyState title="Este negocio aún no tiene inmuebles publicados" />
      )}
    </div>
  );
}
