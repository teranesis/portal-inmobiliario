import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isAdmin, requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui/misc";
import { PropertyForm } from "@/components/dashboard/property-form";

export const metadata = { title: "Nueva propiedad" };

export default async function NewPropertyPage() {
  const user = await requireUser();
  const admin = isAdmin(user);
  const businesses = admin
    ? await prisma.business.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } })
    : [];

  return (
    <div>
      <PageHeader
        title="Publicar propiedad"
        description="Completa los 5 pasos. Puedes guardar como borrador y publicar después."
        actions={
          <Link href="/dashboard/propiedades" className="text-sm text-brand-700 hover:underline">
            ← Volver a propiedades
          </Link>
        }
      />
      {!admin && !user.businessId ? (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          Tu usuario no está asociado a ningún negocio. Pide al administrador que te asigne uno.
        </p>
      ) : (
        <PropertyForm businesses={businesses} isAdmin={admin} />
      )}
    </div>
  );
}
