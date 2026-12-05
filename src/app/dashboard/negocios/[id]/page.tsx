import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { Badge, Card, PageHeader } from "@/components/ui/misc";
import { BusinessForm } from "@/components/dashboard/business-form";
import { UserForm } from "@/components/dashboard/user-form";
import { DeleteUserButton } from "@/components/dashboard/delete-user-button";

export const metadata = { title: "Editar negocio" };

export default async function EditBusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const business = await prisma.business.findUnique({
    where: { id },
    include: { users: { orderBy: { createdAt: "asc" } }, _count: { select: { properties: true } } },
  });
  if (!business) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title={business.name}
        description={`${business._count.properties} propiedades`}
        actions={
          <div className="flex items-center gap-3">
            <Badge tone={business.active ? "green" : "red"}>{business.active ? "Activo" : "Inactivo"}</Badge>
            <Link href={`/negocio/${business.id}`} target="_blank" className="text-sm text-brand-700 hover:underline">
              Ver perfil público
            </Link>
            <Link href="/dashboard/negocios" className="text-sm text-brand-700 hover:underline">
              ← Volver
            </Link>
          </div>
        }
      />

      <BusinessForm
        business={{
          id: business.id,
          name: business.name,
          whatsapp: business.whatsapp,
          phone: business.phone,
          email: business.email,
          address: business.address,
          city: business.city,
          description: business.description,
          logo: business.logo,
        }}
      />

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Usuarios del negocio</h2>
        <Card className="divide-y divide-slate-100">
          {business.users.length === 0 && <p className="p-4 text-sm text-slate-500">Este negocio aún no tiene usuarios.</p>}
          {business.users.map((u) => (
            <div key={u.id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-medium text-slate-900">{u.name}</p>
                <p className="text-xs text-slate-500">
                  {u.email} · desde {formatDate(u.createdAt)}
                </p>
              </div>
              {u.id !== admin.id && <DeleteUserButton id={u.id} email={u.email} />}
            </div>
          ))}
        </Card>
        <Card className="mt-4 p-5">
          <h3 className="mb-3 font-medium text-slate-900">Agregar usuario a este negocio</h3>
          <UserForm businesses={[]} fixedBusinessId={business.id} />
        </Card>
      </section>
    </div>
  );
}
