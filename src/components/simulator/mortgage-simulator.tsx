"use client";

import { useMemo, useState } from "react";
import { formatCOP } from "@/lib/utils";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Card } from "@/components/ui/misc";

/**
 * Cuota fija (sistema francés) con tasa efectiva anual convertida a mensual:
 *   i = (1 + EA)^(1/12) - 1
 *   cuota = P · i / (1 - (1 + i)^-n)
 */
export function MortgageSimulator({ initialValue }: { initialValue?: number }) {
  const [value, setValue] = useState(String(initialValue ?? 300_000_000));
  const [downPct, setDownPct] = useState("30");
  const [rate, setRate] = useState("12.5");
  const [years, setYears] = useState("20");

  const r = useMemo(() => {
    const price = Number(value) || 0;
    const down = (price * (Number(downPct) || 0)) / 100;
    const principal = Math.max(0, price - down);
    const ea = (Number(rate) || 0) / 100;
    const n = (Number(years) || 0) * 12;
    const i = Math.pow(1 + ea, 1 / 12) - 1;
    const payment = n === 0 ? 0 : i === 0 ? principal / n : (principal * i) / (1 - Math.pow(1 + i, -n));
    const total = payment * n;
    return {
      down,
      principal,
      monthlyRate: i * 100,
      payment,
      total,
      interest: Math.max(0, total - principal),
      income: payment / 0.3, // la cuota no debería superar el 30% de los ingresos
    };
  }, [value, downPct, rate, years]);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="space-y-4 p-6">
        <Field label="Valor del inmueble (COP)" hint={formatCOP(Number(value) || 0)} htmlFor="sim-value">
          <Input id="sim-value" type="number" min={0} step={1_000_000} value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
        <Field label={`Cuota inicial: ${downPct}%`} hint={formatCOP(r.down)} htmlFor="sim-down">
          <input
            id="sim-down"
            type="range"
            min={10}
            max={70}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(e.target.value)}
            className="w-full accent-brand-600"
          />
        </Field>
        <Field label="Tasa de interés efectiva anual (%)" hint={`Equivale a ${r.monthlyRate.toFixed(3)}% mensual`} htmlFor="sim-rate">
          <Input id="sim-rate" type="number" min={0} max={40} step={0.1} value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Plazo" htmlFor="sim-years">
          <Select id="sim-years" value={years} onChange={(e) => setYears(e.target.value)}>
            {[5, 10, 15, 20, 25, 30].map((y) => (
              <option key={y} value={y}>
                {y} años ({y * 12} meses)
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white">
        <div>
          <p className="text-sm text-brand-100">Cuota mensual estimada</p>
          <p className="mt-1 text-4xl font-extrabold">{formatCOP(r.payment)}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between border-b border-white/15 pb-2">
              <dt className="text-brand-100">Monto a financiar</dt>
              <dd className="font-semibold">{formatCOP(r.principal)}</dd>
            </div>
            <div className="flex justify-between border-b border-white/15 pb-2">
              <dt className="text-brand-100">Total pagado al banco</dt>
              <dd className="font-semibold">{formatCOP(r.total)}</dd>
            </div>
            <div className="flex justify-between border-b border-white/15 pb-2">
              <dt className="text-brand-100">Intereses totales</dt>
              <dd className="font-semibold">{formatCOP(r.interest)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-brand-100">Ingresos mensuales sugeridos</dt>
              <dd className="font-semibold">{formatCOP(r.income)}</dd>
            </div>
          </dl>
        </div>
        <p className="mt-6 text-xs text-brand-200">
          No incluye seguros de vida e incendio ni gastos notariales. Los bancos suelen exigir que la cuota no supere el 30%
          de los ingresos familiares.
        </p>
      </Card>
    </div>
  );
}
