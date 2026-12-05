import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdmin, propertyScope, requireUser } from "@/lib/session";
import { STATUS_LABELS } from "@/lib/constants";
import { Badge, PageHeader, STATUS_TONES } from "@/components/ui/misc";
import { PropertyForm } from "@/components/dashboard/property-form";

export const metadata = { title: "Editar propiedad" };

const str = (v: number | string | null | undefined) => (v == null ? "" : String(v));

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const propertyId = Number(id);
  if (!Number.isInteger(propertyId)) notFound();

  const property = await prisma.property.findFirst({
    where: { id: propertyId, ...propertyScope(user) },
    include: { images: { orderBy: { order: "asc" } }, amenities: true },
  });
  if (!property) notFound();

  const admin = isAdmin(user);
  const businesses = admin
    ? await prisma.business.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })
    : [];

  return (
    <div>
      <PageHeader
        title={`Editar ${property.code}`}
        description={property.title}
        actions={
          <div className="flex items-center gap-3">
            <Badge tone={STATUS_TONES[property.status]}>
              {STATUS_LABELS[property.status as keyof typeof STATUS_LABELS]}
            </Badge>
            <Link href="/dashboard/propiedades" className="text-sm text-brand-700 hover:underline">
              ← Volver
            </Link>
          </div>
        }
      />
      <PropertyForm
        propertyId={property.id}
        isAdmin={admin}
        businesses={businesses}
        initialStatus={property.status}
        initialImages={property.images.map((i) => ({ id: i.id, url: i.url, isCover: i.isCover }))}
        initial={{
          title: property.title,
          description: property.description,
          type: property.type,
          operation: property.operation,
          price: str(property.price),
          adminFee: str(property.adminFee),
          builtArea: str(property.builtArea),
          privateArea: str(property.privateArea),
          bedrooms: str(property.bedrooms),
          bathrooms: str(property.bathrooms),
          parking: str(property.parking),
          stratum: str(property.stratum),
          floor: str(property.floor),
          age: str(property.age),
          city: property.city,
          neighborhood: property.neighborhood,
          address: str(property.address),
          latitude: str(property.latitude),
          longitude: str(property.longitude),
          amenities: property.amenities.map((a) => a.name),
          businessId: property.businessId,
        }}
      />
    </div>
  );
}
