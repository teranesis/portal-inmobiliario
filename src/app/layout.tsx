import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Portal Inmobiliario — Casas y apartamentos en Colombia", template: "%s | Portal Inmobiliario" },
  description:
    "Encuentra casas, apartamentos, oficinas, locales, bodegas, lotes y fincas en venta y arriendo en Colombia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>{children}</body>
    </html>
  );
}
