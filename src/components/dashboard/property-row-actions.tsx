"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CheckCircle2, Copy, Eye, Pause, Pencil, Play, Star, Trash2 } from "lucide-react";
import {
  deleteProperty,
  duplicateProperty,
  setPropertyStatus,
  toggleFeatured,
  type ActionResult,
} from "@/actions/properties";
import { cn } from "@/lib/utils";

export function PropertyRowActions({
  id,
  code,
  status,
  featured,
  isAdmin,
}: {
  id: number;
  code: string;
  status: string;
  featured: boolean;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<ActionResult>, after?: (r: ActionResult) => void) =>
    start(async () => {
      const result = await fn();
      if (!result.ok) alert(result.error);
      else after?.(result);
      router.refresh();
    });

  const btn = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40";

  return (
    <div className={cn("flex items-center justify-end gap-0.5", pending && "pointer-events-none opacity-50")}>
      {status === "PUBLICADA" && (
        <Link href={`/inmueble/${code}`} target="_blank" className={btn} title="Ver en el portal">
          <Eye className="h-4 w-4" />
        </Link>
      )}
      <Link href={`/dashboard/propiedades/${id}/editar`} className={btn} title="Editar">
        <Pencil className="h-4 w-4" />
      </Link>
      {status === "PUBLICADA" ? (
        <button className={btn} title="Pausar" onClick={() => run(() => setPropertyStatus(id, "PAUSADA"))}>
          <Pause className="h-4 w-4" />
        </button>
      ) : (
        <button className={btn} title="Publicar" onClick={() => run(() => setPropertyStatus(id, "PUBLICADA"))}>
          <Play className="h-4 w-4" />
        </button>
      )}
      {status !== "VENDIDA" && (
        <button
          className={btn}
          title="Marcar como vendida / arrendada"
          onClick={() => run(() => setPropertyStatus(id, "VENDIDA"))}
        >
          <CheckCircle2 className="h-4 w-4" />
        </button>
      )}
      {isAdmin && (
        <button className={btn} title={featured ? "Quitar de destacadas" : "Destacar"} onClick={() => run(() => toggleFeatured(id))}>
          <Star className={cn("h-4 w-4", featured && "fill-amber-400 text-amber-400")} />
        </button>
      )}
      <button
        className={btn}
        title="Duplicar"
        onClick={() =>
          run(
            () => duplicateProperty(id),
            (r) => r.ok && r.id && router.push(`/dashboard/propiedades/${r.id}/editar`),
          )
        }
      >
        <Copy className="h-4 w-4" />
      </button>
      <button
        className={cn(btn, "hover:bg-red-50 hover:text-red-600")}
        title="Eliminar"
        onClick={() => {
          if (confirm(`¿Eliminar la propiedad ${code}? Se borrarán también sus fotos. Esta acción no se puede deshacer.`)) {
            run(() => deleteProperty(id));
          }
        }}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
