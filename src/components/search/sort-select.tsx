"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/form-controls";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <Select
      aria-label="Ordenar por"
      className="w-auto"
      value={value}
      onChange={(e) => {
        const qs = new URLSearchParams(searchParams.toString());
        qs.set("orden", e.target.value);
        qs.delete("pagina");
        router.push(`${pathname}?${qs}`);
      }}
    >
      <option value="recientes">Más recientes</option>
      <option value="precio_asc">Menor precio</option>
      <option value="precio_desc">Mayor precio</option>
      <option value="area">Mayor área</option>
    </Select>
  );
}
