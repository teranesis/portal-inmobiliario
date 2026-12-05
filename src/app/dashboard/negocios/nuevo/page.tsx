import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { PageHeader } from "@/components/ui/misc";
import { BusinessForm } from "@/components/dashboard/business-form";

export const metadata = { title: "Nuevo negocio" };

export default async function NewBusinessPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Nuevo negocio"
        description="Después de crearlo podrás agregarle usuarios desde su ficha."
        actions={
          <Link href="/dashboard/negocios" className="text-sm text-brand-700 hover:underline">
            ← Volver
          </Link>
        }
      />
      <BusinessForm redirectTo="/dashboard/negocios" />
    </div>
  );
}
