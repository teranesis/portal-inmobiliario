export const ROLES = ["ADMIN", "NEGOCIO"] as const;
export type Role = (typeof ROLES)[number];

export const PROPERTY_TYPES = [
  "CASA",
  "APARTAMENTO",
  "OFICINA",
  "LOCAL",
  "BODEGA",
  "LOTE",
  "FINCA",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const TYPE_LABELS: Record<PropertyType, string> = {
  CASA: "Casa",
  APARTAMENTO: "Apartamento",
  OFICINA: "Oficina",
  LOCAL: "Local",
  BODEGA: "Bodega",
  LOTE: "Lote",
  FINCA: "Finca",
};

export const OPERATIONS = ["VENTA", "ARRIENDO"] as const;
export type Operation = (typeof OPERATIONS)[number];

export const OPERATION_LABELS: Record<Operation, string> = {
  VENTA: "Venta",
  ARRIENDO: "Arriendo",
};

export const STATUSES = ["BORRADOR", "PUBLICADA", "PAUSADA", "VENDIDA"] as const;
export type PropertyStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  BORRADOR: "Borrador",
  PUBLICADA: "Publicada",
  PAUSADA: "Pausada",
  VENDIDA: "Vendida / Arrendada",
};

export const LEAD_SOURCES = ["WHATSAPP", "FORMULARIO"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const CITIES: { name: string; lat: number; lng: number }[] = [
  { name: "Bogotá", lat: 4.711, lng: -74.0721 },
  { name: "Medellín", lat: 6.2442, lng: -75.5812 },
  { name: "Cali", lat: 3.4516, lng: -76.532 },
  { name: "Barranquilla", lat: 10.9685, lng: -74.7813 },
  { name: "Cartagena", lat: 10.391, lng: -75.4794 },
  { name: "Bucaramanga", lat: 7.1193, lng: -73.1227 },
  { name: "Pereira", lat: 4.8133, lng: -75.6961 },
  { name: "Santa Marta", lat: 11.2408, lng: -74.199 },
  { name: "Manizales", lat: 5.0703, lng: -75.5138 },
  { name: "Villavicencio", lat: 4.142, lng: -73.6266 },
];

export const AMENITIES = [
  "Piscina",
  "Gimnasio",
  "Ascensor",
  "Balcón",
  "Terraza",
  "Vigilancia 24h",
  "Zona BBQ",
  "Parque infantil",
  "Salón comunal",
  "Chimenea",
  "Cuarto útil",
  "Jardín",
  "Aire acondicionado",
  "Planta eléctrica",
];

export const DEFAULT_CENTER = { lat: 4.711, lng: -74.0721 }; // Bogotá
export const PAGE_SIZE = 12;
export const PLACEHOLDER_IMAGE = "/placeholders/sin-foto.svg";
