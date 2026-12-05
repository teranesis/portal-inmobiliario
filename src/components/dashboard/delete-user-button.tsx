"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteUser } from "@/actions/businesses";

export function DeleteUserButton({ id, email }: { id: string; email: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      title="Eliminar usuario"
      className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
      onClick={() => {
        if (!confirm(`¿Eliminar el usuario ${email}? No podrá volver a ingresar.`)) return;
        start(async () => {
          const r = await deleteUser(id);
          if (!r.ok) alert(r.error);
          router.refresh();
        });
      }}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
