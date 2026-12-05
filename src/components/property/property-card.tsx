import Link from "next/link";
import { Bath, BedDouble, Car, MapPin, Ruler, Star } from "lucide-react";
import type { CardProperty } from "@/lib/queries";
import { OPERATION_LABELS, PLACEHOLDER_IMAGE, TYPE_LABELS } from "@/lib/constants";
import { formatCOP, formatNumber } from "@/lib/utils";
import { WhatsAppButton } from "./whatsapp-button";

export function PropertyCard({ property: p }: { property: CardProperty }) {
  const image = p.images[0]?.url ?? PLACEHOLDER_IMAGE;
  const type = TYPE_LABELS[p.type as keyof typeof TYPE_LABELS] ?? p.type;
  const operation = OPERATION_LABELS[p.operation as keyof typeof OPERATION_LABELS] ?? p.operation;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/inmueble/${p.code}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={p.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow">
          {type} en {operation.toLowerCase()}
        </span>
        {p.featured && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-semibold text-amber-950 shadow">
            <Star className="h-3 w-3 fill-current" /> Destacado
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xl font-bold text-slate-900">
          {formatCOP(p.price)}
          {p.operation === "ARRIENDO" && <span className="text-sm font-normal text-slate-500"> /mes</span>}
        </p>
        {p.adminFee ? <p className="text-xs text-slate-500">+ {formatCOP(p.adminFee)} administración</p> : null}
        <Link href={`/inmueble/${p.code}`} className="mt-1 line-clamp-2 font-medium text-slate-800 hover:text-brand-700">
          {p.title}
        </Link>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> {p.neighborhood}, {p.city}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
          {p.builtArea ? (
            <span className="flex items-center gap-1">
              <Ruler className="h-4 w-4 text-slate-400" /> {formatNumber(p.builtArea)} m²
            </span>
          ) : null}
          {p.bedrooms > 0 && (
            <span className="flex items-center gap-1">
              <BedDouble className="h-4 w-4 text-slate-400" /> {p.bedrooms}
            </span>
          )}
          {p.bathrooms > 0 && (
            <span className="flex items-center gap-1">
              <Bath className="h-4 w-4 text-slate-400" /> {p.bathrooms}
            </span>
          )}
          {p.parking > 0 && (
            <span className="flex items-center gap-1">
              <Car className="h-4 w-4 text-slate-400" /> {p.parking}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <Link href={`/negocio/${p.business.id}`} className="truncate text-xs text-slate-500 hover:text-brand-700">
            {p.business.name}
          </Link>
          <WhatsAppButton
            propertyId={p.id}
            code={p.code}
            title={p.title}
            whatsapp={p.business.whatsapp}
            size="sm"
            label="WhatsApp"
          />
        </div>
      </div>
    </article>
  );
}

export function PropertyGrid({ properties }: { properties: CardProperty[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}
