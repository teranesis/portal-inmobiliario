"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Store,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: typeof Home; adminOnly?: boolean; exact?: boolean };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/propiedades", label: "Propiedades", icon: Home },
  { href: "/dashboard/leads", label: "Leads", icon: MessageCircle },
  { href: "/dashboard/negocios", label: "Negocios", icon: Store, adminOnly: true },
  { href: "/dashboard/usuarios", label: "Usuarios", icon: Users, adminOnly: true },
  { href: "/dashboard/perfil", label: "Mi perfil", icon: UserCircle },
];

export function Sidebar({
  user,
  businessName,
}: {
  user: { name: string; email: string; role: "ADMIN" | "NEGOCIO" };
  businessName?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((i) => !i.adminOnly || user.role === "ADMIN");

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <>
      {/* Barra superior en móvil */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-brand-700">
          <Building2 className="h-6 w-6" /> Panel
        </Link>
        <button onClick={() => setOpen(true)} aria-label="Abrir menú" className="rounded-lg p-2 hover:bg-slate-100">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-200 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold text-white">
            <Building2 className="h-6 w-6 text-brand-400" /> Portal Inmobiliario
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden" aria-label="Cerrar menú">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mb-4 rounded-lg bg-slate-800 px-3 py-2 text-xs">
          <p className="font-semibold text-white">{user.name}</p>
          <p className="truncate text-slate-400">{user.email}</p>
          <p className="mt-1 text-brand-300">
            {user.role === "ADMIN" ? "Administrador" : businessName ?? "Negocio"}
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(item) ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 border-t border-slate-800 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" /> Ver portal
          </Link>
          <form action={logoutAction}>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
