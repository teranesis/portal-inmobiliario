"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/misc";

// Leaflet usa `window`, por eso los mapas se cargan solo en el navegador.
export const LocationPickerMap = dynamic(() => import("./leaflet-maps").then((m) => m.LocationPickerMap), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full" />,
});

export const SingleLocationMap = dynamic(() => import("./leaflet-maps").then((m) => m.SingleLocationMap), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full" />,
});

export const PropertiesMap = dynamic(() => import("./leaflet-maps").then((m) => m.PropertiesMap), {
  ssr: false,
  loading: () => <Skeleton className="h-[600px] w-full" />,
});

export type { MapProperty } from "./leaflet-maps";
