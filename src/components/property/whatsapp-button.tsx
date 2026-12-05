"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Abre WhatsApp con el número del negocio y un mensaje con el código del inmueble.
 * Antes registra el clic como lead (sin bloquear la apertura de WhatsApp).
 */
export function WhatsAppButton({
  propertyId,
  code,
  title,
  whatsapp,
  size = "md",
  className,
  label = "Contactar por WhatsApp",
}: {
  propertyId: number;
  code: string;
  title: string;
  whatsapp: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  function handleClick() {
    const propertyUrl = `${window.location.origin}/inmueble/${code}`;
    const url = buildWhatsappUrl(whatsapp, { code, title }, propertyUrl);

    const payload = JSON.stringify({ propertyId, source: "WHATSAPP" });
    const blob = new Blob([payload], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/leads", blob)) {
      fetch("/api/leads", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(
        () => undefined,
      );
    }

    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <button type="button" onClick={handleClick} className={cn(buttonClasses("whatsapp", size), className)}>
      <MessageCircle className="h-4 w-4" />
      {label}
    </button>
  );
}
