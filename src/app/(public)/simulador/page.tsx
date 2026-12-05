import type { Metadata } from "next";
import { MortgageSimulator } from "@/components/simulator/mortgage-simulator";
import { sp, toInt } from "@/lib/utils";

export const metadata: Metadata = { title: "Simulador de crédito hipotecario" };

export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialValue = toInt(sp((await searchParams).valor));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Simulador de crédito hipotecario</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Calcula la cuota mensual aproximada de tu crédito de vivienda en pesos con cuota fija. Es una estimación: la tasa,
        los seguros y las condiciones reales dependen de cada banco.
      </p>
      <div className="mt-8">
        <MortgageSimulator initialValue={initialValue} />
      </div>
    </div>
  );
}
