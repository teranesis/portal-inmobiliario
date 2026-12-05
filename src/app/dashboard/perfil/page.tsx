import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Card, PageHeader } from "@/components/ui/misc";
import { BusinessForm } from "@/components/dashboard/business-form";
import { PasswordForm, ProfileForm } from "@/components/dashboard/profile-forms";

export const metadata = { title: "Mi perfil" };

export default async function ProfilePage() {
  const session = await requireUser();
  const [user, business] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: session.id } }),
    session.role === "NEGOCIO" && session.businessId
      ? prisma.business.findUnique({ where: { id: session.businessId } })
      : null,
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Mi perfil" description="Tus datos de acceso y los de tu negocio" />

      {business && (
        <section>
          <h2 className="mb-1 text-lg font-semibold text-slate-900">Mi negocio</h2>
          <p className="mb-3 text-sm text-slate-500">
            El número de WhatsApp es al que llegarán los mensajes de los interesados en tus propiedades.
          </p>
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
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Datos personales</h2>
          <ProfileForm name={user.name} email={user.email} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Cambiar contraseña</h2>
          <PasswordForm />
        </Card>
      </div>
    </div>
  );
}
