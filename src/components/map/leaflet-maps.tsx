"use client";

// Componentes Leaflet. Se cargan solo en el navegador desde ./index.tsx (ssr: false).
import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { formatCOP } from "@/lib/utils";

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const pinIcon = L.divIcon({ className: "map-pin", html: "<span></span>", iconSize: [26, 26], iconAnchor: [13, 26] });

function shortPrice(price: number) {
  if (price >= 1_000_000_000) return `$${(price / 1_000_000_000).toFixed(1).replace(".0", "")} mil M`;
  if (price >= 1_000_000) return `$${Math.round(price / 1_000_000)} M`;
  return formatCOP(price);
}

/** Mueve el mapa cuando cambia la ciudad seleccionada (no en el primer render). */
function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    map.setView([lat, lng], 13);
  }, [lat, lng, map]);
  return null;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

/** Mapa para marcar la ubicación de una propiedad (clic o arrastrar el marcador). */
export function LocationPickerMap({
  center,
  value,
  onChange,
}: {
  center: { lat: number; lng: number };
  value?: { lat: number; lng: number } | null;
  onChange: (lat: number, lng: number) => void;
}) {
  const focus = value ?? center;
  return (
    <MapContainer center={[focus.lat, focus.lng]} zoom={value ? 16 : 13} className="h-80 w-full rounded-lg" scrollWheelZoom>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Recenter lat={center.lat} lng={center.lng} />
      <ClickHandler onPick={onChange} />
      {value && (
        <Marker
          position={[value.lat, value.lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend(e) {
              const p = (e.target as L.Marker).getLatLng();
              onChange(Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6)));
            },
          }}
        />
      )}
    </MapContainer>
  );
}

/** Mapa de solo lectura con la ubicación de un inmueble. */
export function SingleLocationMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer center={[lat, lng]} zoom={15} className="h-72 w-full rounded-xl" scrollWheelZoom={false}>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Marker position={[lat, lng]} icon={pinIcon} />
    </MapContainer>
  );
}

export type MapProperty = {
  id: number;
  code: string;
  title: string;
  price: number;
  latitude: number;
  longitude: number;
  image: string;
  city: string;
  neighborhood: string;
};

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 14);
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40] });
  }, [points, map]);
  return null;
}

/** Mapa de resultados de búsqueda con el precio de cada inmueble. */
export function PropertiesMap({ properties }: { properties: MapProperty[] }) {
  const points = useMemo(
    () => properties.map((p) => [p.latitude, p.longitude] as [number, number]),
    [properties],
  );
  const center = points[0] ?? [4.711, -74.0721];

  return (
    <MapContainer center={center} zoom={12} className="h-[600px] w-full rounded-xl" scrollWheelZoom>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <FitBounds points={points} />
      {properties.map((p) => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={L.divIcon({ className: "map-price", html: `<span>${shortPrice(p.price)}</span>`, iconSize: [0, 0] })}
        >
          <Popup>
            <a href={`/inmueble/${p.code}`} className="block w-52 text-slate-900 no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="mb-2 h-28 w-full rounded object-cover" />
              <strong className="block text-sm">{formatCOP(p.price)}</strong>
              <span className="block text-xs">{p.title}</span>
              <span className="block text-xs text-slate-500">
                {p.neighborhood}, {p.city}
              </span>
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
