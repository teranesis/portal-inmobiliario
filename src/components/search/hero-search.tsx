"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Hash, Search } from "lucide-react";
import { CITIES, OPERATIONS, OPERATION_LABELS, PROPERTY_TYPES, TYPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";

export function HeroSearch() {
  const router = useRouter();
  const [operation, setOperation] = useState<string>("VENTA");
  const [type, setType] = useState("");
  const [city, setCity] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"filtros" | "codigo">("filtros");

  function search(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "codigo") {
      const clean = code.trim().toUpperCase();
      if (!clean) return;
      const full = /^\d+$/.test(clean) ? `MC-${clean.padStart(6, "0")}` : clean;
      router.push(`/inmueble/${encodeURIComponent(full)}`);
      return;
    }
    const qs = new URLSearchParams({ operacion: operation });
    if (type) qs.set("tipo", type);
    if (city) qs.set("ciudad", city);
    router.push(`/buscar?${qs}`);
  }

  return (
    <form onSubmit={search} className="rounded-2xl bg-white p-4 shadow-xl sm:p-5">
      <div className="mb-4 flex flex-wrap gap-2">
        {OPERATIONS.map((op) => (
          <button
            key={op}
            type="button"
            onClick={() => {
              setMode("filtros");
              setOperation(op);
            }}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              mode === "filtros" && operation === op ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
            )}
          >
            {op === "VENTA" ? "Comprar" : "Arrendar"}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setMode("codigo")}
          className={cn(
            "flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-semibold",
            mode === "codigo" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
        >
          <Hash className="h-3.5 w-3.5" /> Por código
        </button>
      </div>

      {mode === "filtros" ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Tipo de inmueble" className="h-12">
            <option value="">Todos los inmuebles</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
          <Select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Ciudad" className="h-12">
            <option value="">Todas las ciudades</option>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </Select>
          <Button type="submit" size="lg">
            <Search className="h-5 w-5" /> Buscar {OPERATION_LABELS[operation as keyof typeof OPERATION_LABELS]?.toLowerCase()}
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Ej: MC-000123 o 123"
            className="h-12"
            aria-label="Código del inmueble"
          />
          <Button type="submit" size="lg">
            <Search className="h-5 w-5" /> Buscar código
          </Button>
        </div>
      )}
    </form>
  );
}
