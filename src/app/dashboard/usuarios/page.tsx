import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { Badge, Card, PageHeader } from "@/components/ui/misc";
import { UserForm } from "@/components/dashboard/user-form";
import { DeleteUserButton } from "@/components/dashboard/delete-user-button";

export const metadata = { title: "Usuarios" };

export default async function UsersPage() {
  const admin = await requireAdmin();
  const [users, businesses] = await Promise.all([
    prisma.user.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }], include: { business: { select: { name: true } } } }),
    prisma.business.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Usuarios" description="Administradores y usuarios de cada negocio" />

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Negocio</th>
              <th className="px-4 py-3">Creado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={u.role === "ADMIN" ? "blue" : "slate"}>{u.role === "ADMIN" ? "Administrador" : "Negocio"}</Badge>
                </td>
                <td className="px-4 py-3 text-slate-600">{u.business?.name ?? "—"}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3 text-right">{u.id !== admin.id && <DeleteUserButton id={u.id} email={u.email} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Crear usuario</h2>
        <UserForm businesses={businesses} />
      </Card>
    </div>
  );
}
