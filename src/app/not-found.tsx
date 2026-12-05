import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <SearchX className="h-16 w-16 text-brand-600" />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Página no encontrada</h1>
      <p className="mt-2 max-w-md text-slate-500">
        El inmueble o la página que buscas no existe, fue retirada o cambió de dirección.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonClasses("primary")}>
          Ir al inicio
        </Link>
        <Link href="/buscar" className={buttonClasses("outline")}>
          Buscar inmuebles
        </Link>
      </div>
    </main>
  );
}
