import Link from "next/link";
import { Building2, Calculator, Search } from "lucide-react";
import { auth } from "@/auth";
import { buttonClasses } from "@/components/ui/button";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand-700">
            <Building2 className="h-7 w-7" />
            <span className="hidden sm:inline">Portal Inmobiliario</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm font-medium text-slate-700 sm:gap-4">
            <Link href="/buscar?operacion=VENTA" className="rounded-lg px-2 py-2 hover:text-brand-700">
              Comprar
            </Link>
            <Link href="/buscar?operacion=ARRIENDO" className="rounded-lg px-2 py-2 hover:text-brand-700">
              Arrendar
            </Link>
            <Link href="/simulador" className="hidden items-center gap-1 rounded-lg px-2 py-2 hover:text-brand-700 sm:flex">
              <Calculator className="h-4 w-4" /> Simulador
            </Link>
            <Link href="/buscar" className="rounded-lg p-2 hover:text-brand-700 sm:hidden" aria-label="Buscar">
              <Search className="h-5 w-5" />
            </Link>
            <Link href={session ? "/dashboard" : "/login"} className={buttonClasses("primary", "sm")}>
              {session ? "Mi panel" : "Publicar / Ingresar"}
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="mt-16 bg-slate-900 text-slate-400">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="flex items-center gap-2 font-bold text-white">
              <Building2 className="h-5 w-5 text-brand-400" /> Portal Inmobiliario
            </p>
            <p className="mt-2 text-sm">Casas, apartamentos, oficinas, locales, bodegas, lotes y fincas en toda Colombia.</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">Explora</p>
            <ul className="space-y-1">
              <li><Link href="/buscar?operacion=VENTA" className="hover:text-white">Inmuebles en venta</Link></li>
              <li><Link href="/buscar?operacion=ARRIENDO" className="hover:text-white">Inmuebles en arriendo</Link></li>
              <li><Link href="/buscar?vista=mapa" className="hover:text-white">Buscar en el mapa</Link></li>
              <li><Link href="/simulador" className="hover:text-white">Simulador de crédito</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">¿Eres inmobiliaria?</p>
            <p>Publica tus inmuebles y recibe contactos directo en tu WhatsApp.</p>
            <Link href="/login" className="mt-2 inline-block text-brand-300 hover:text-white">
              Ingresar al panel →
            </Link>
          </div>
        </div>
        <p className="border-t border-slate-800 py-4 text-center text-xs">
          © {new Date().getFullYear()} Portal Inmobiliario · Proyecto local de demostración
        </p>
      </footer>
    </div>
  );
}
