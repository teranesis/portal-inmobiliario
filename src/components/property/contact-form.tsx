"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form-controls";
import { Alert } from "@/components/ui/misc";

export function ContactForm({ propertyId, code }: { propertyId: number; code: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId,
        source: "FORMULARIO",
        name: String(fd.get("name") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        message: String(fd.get("message") ?? ""),
      }),
    }).catch(() => null);

    if (res?.ok) {
      setStatus("sent");
    } else {
      setStatus("error");
      setError((await res?.json().catch(() => null))?.error ?? "No se pudo enviar. Intenta de nuevo.");
    }
  }

  if (status === "sent") {
    return <Alert tone="green">¡Mensaje enviado! El anunciante se pondrá en contacto contigo pronto.</Alert>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {status === "error" && <Alert>{error}</Alert>}
      <Input name="name" placeholder="Tu nombre" required maxLength={100} />
      <Input name="phone" placeholder="Tu teléfono" required inputMode="tel" maxLength={30} />
      <Textarea
        name="message"
        rows={3}
        maxLength={1000}
        defaultValue={`Hola, me interesa el inmueble ${code}. ¿Sigue disponible?`}
      />
      <Button type="submit" variant="outline" className="w-full" disabled={status === "sending"}>
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
      </Button>
    </form>
  );
}
