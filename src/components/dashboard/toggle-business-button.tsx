"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleBusinessActive } from "@/actions/businesses";
import { Button } from "@/components/ui/button";

export function ToggleBusinessButton({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      size="sm"
      variant={active ? "ghost" : "outline"}
      disabled={pending}
      onClick={() => {
        if (active && !confirm("¿Desactivar este negocio? Sus propiedades dejarán de verse en el portal.")) return;
        start(async () => {
          const r = await toggleBusinessActive(id);
          if (!r.ok) alert(r.error);
          router.refresh();
        });
      }}
    >
      {active ? "Desactivar" : "Activar"}
    </Button>
  );
}
