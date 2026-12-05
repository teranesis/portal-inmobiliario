import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { CITIES, OPERATIONS, OPERATION_LABELS, PROPERTY_TYPES, TYPE_LABELS } from "@/lib/constants";
import { sp } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";

/** Filtros de búsqueda: formulario GET, así cada filtro queda en la URL. */
export function SearchFilters({ params }: { params: Record<string, string | string[] | undefined> }) {
  const v = (k: string) => sp(params[k]) ?? "";

  return (
    <details open className="group rounded-xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-20">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold text-slate-900 lg:cursor-default">
        <SlidersHorizontal className="h-4 w-4" /> Filtros
      </summary>
      <form method="GET" action="/buscar" className="space-y-4 border-t border-slate-100 p-4">
        {v("vista") && <input type="hidden" name="vista" value={v("vista")} />}
        {v("orden") && <input type="hidden" name="orden" value={v("orden")} />}

        <Field label="Operación">
          <Select name="operacion" defaultValue={v("operacion")}>
            <option value="">Venta y arriendo</option>
            {OPERATIONS.map((o) => (
              <option key={o} value={o}>
                {OPERATION_LABELS[o]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo de inmueble">
          <Select name="tipo" defaultValue={v("tipo")}>
            <option value="">Todos</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Ciudad">
          <Select name="ciudad" defaultValue={v("ciudad")}>
            <option value="">Todas</option>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Barrio">
          <Input name="barrio" defaultValue={v("barrio")} placeholder="Ej: Chapinero" />
        </Field>
        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">Precio (COP)</p>
          <div className="grid grid-cols-2 gap-2">
            <Input name="precioMin" type="number" min={0} step={1000000} defaultValue={v("precioMin")} placeholder="Mínimo" />
            <Input name="precioMax" type="number" min={0} step={1000000} defaultValue={v("precioMax")} placeholder="Máximo" />
          </div>
        </div>
        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">Área construida (m²)</p>
          <div className="grid grid-cols-2 gap-2">
            <Input name="areaMin" type="number" min={0} defaultValue={v("areaMin")} placeholder="Mín." />
            <Input name="areaMax" type="number" min={0} defaultValue={v("areaMax")} placeholder="Máx." />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Habitaciones">
            <Select name="habitaciones" defaultValue={v("habitaciones")}>
              <option value="">Todas</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}+
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Baños">
            <Select name="banos" defaultValue={v("banos")}>
              <option value="">Todos</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}+
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Estrato">
          <Select name="estrato" defaultValue={v("estrato")}>
            <option value="">Todos</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </Field>

        <Button type="submit" className="w-full">
          Aplicar filtros
        </Button>
        <Link href="/buscar" className="block text-center text-sm text-slate-500 hover:text-brand-700">
          Limpiar filtros
        </Link>
      </form>
    </details>
  );
}
