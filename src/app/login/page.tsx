import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-brand-700">
          <Building2 className="h-8 w-8" />
          <span className="text-xl font-bold">Portal Inmobiliario</span>
        </Link>
        <h1 className="text-center text-2xl font-bold text-slate-900">Iniciar sesión</h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-500">
          Ingresa para administrar tus propiedades
        </p>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="text-brand-700 hover:underline">
            ← Volver al portal
          </Link>
        </p>
      </div>
    </main>
  );
}
