"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Algo salió mal</h1>
      <p className="mt-2 max-w-md text-slate-500">
        {error.message || "Ocurrió un error inesperado. Intenta de nuevo en unos segundos."}
      </p>
      <Button className="mt-6" onClick={reset}>
        Intentar de nuevo
      </Button>
    </main>
  );
}
