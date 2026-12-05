import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/dashboard/sidebar";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const business = user.businessId
    ? await prisma.business.findUnique({ where: { id: user.businessId }, select: { name: true } })
    : null;

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar
        user={{ name: user.name ?? "", email: user.email ?? "", role: user.role }}
        businessName={business?.name}
      />
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
