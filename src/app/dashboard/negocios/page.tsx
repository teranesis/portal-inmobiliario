import Link from "next/link";
import { Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { formatWhatsapp } from "@/lib/whatsapp";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/misc";
import { buttonClasses } from "@/components/ui/button";
import { ToggleBusinessButton } from "@/components/dashboard/toggle-business-button";

export const metadata = { title: "Negocios" };

export default async function BusinessesPage() {
  await requireAdmin();
  const businesses = await prisma.business.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { properties: true, users: true, leads: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Negocios"
        description="Inmobiliarias y anunciantes con su número de WhatsApp"
        actions={
          <Link href="/dashboard/negocios/nuevo" className={buttonClasses("primary")}>
            + Nuevo negocio
          </Link>
        }
      />
      {businesses.length === 0 ? (
        <EmptyState title="No hay negocios" description="Crea el primer negocio para empezar a publicar." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3">WhatsApp</th>
                <th className="px-4 py-3 text-center">Propiedades</th>
                <th className="px-4 py-3 text-center">Usuarios</th>
                <th className="px-4 py-3 text-center">Leads</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {businesses.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {b.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.logo} alt="" className="h-10 w-10 rounded-lg border object-contain p-0.5" />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                          <Store className="h-5 w-5" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{b.name}</p>
                        <p className="text-xs text-slate-500">{b.city ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <a href={`https://wa.me/${b.whatsapp}`} target="_blank" rel="noreferrer" className="text-whatsapp-dark hover:underline">
                      {formatWhatsapp(b.whatsapp)}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-center">{b._count.properties}</td>
                  <td className="px-4 py-3 text-center">{b._count.users}</td>
                  <td className="px-4 py-3 text-center">{b._count.leads}</td>
                  <td className="px-4 py-3">
                    <Badge tone={b.active ? "green" : "red"}>{b.active ? "Activo" : "Inactivo"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/dashboard/negocios/${b.id}`} className={buttonClasses("outline", "sm")}>
                        Editar
                      </Link>
                      <ToggleBusinessButton id={b.id} active={b.active} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="mt-4 text-xs text-slate-500">
        Al desactivar un negocio, sus propiedades dejan de mostrarse en el portal y sus usuarios no pueden ingresar.
      </p>
    </div>
  );
}
