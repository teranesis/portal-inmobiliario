import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  total,
  perPage,
  params,
  pageParam = "pagina",
}: {
  page: number;
  total: number;
  perPage: number;
  params: Record<string, string | string[] | undefined>;
  pageParam?: string;
}) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (k === pageParam || v === undefined) continue;
      if (Array.isArray(v)) v.forEach((x) => qs.append(k, x));
      else if (v !== "") qs.set(k, v);
    }
    if (p > 1) qs.set(pageParam, String(p));
    const s = qs.toString();
    return s ? `?${s}` : "?";
  };

  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  const base = "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm";

  return (
    <nav className="mt-6 flex items-center justify-center gap-1" aria-label="Paginación">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(base, "border-slate-300 bg-white hover:bg-slate-50")} aria-label="Anterior">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : null}
      {nums.map((n) => (
        <Link
          key={n}
          href={href(n)}
          className={cn(
            base,
            n === page ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50",
          )}
        >
          {n}
        </Link>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} className={cn(base, "border-slate-300 bg-white hover:bg-slate-50")} aria-label="Siguiente">
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : null}
    </nav>
  );
}
