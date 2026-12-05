import { z } from "zod";
import { OPERATIONS, PROPERTY_TYPES, ROLES, STATUSES } from "./constants";
import { isValidWhatsapp } from "./whatsapp";

// Convierte "" en undefined para campos numéricos opcionales de formularios
const optionalNumber = z.preprocess(
  (v) => (v === "" || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v)),
  z.number({ invalid_type_error: "Debe ser un número" }).nonnegative("No puede ser negativo").optional(),
);

const requiredInt = (label: string) =>
  z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? 0 : Number(v)),
    z
      .number({ invalid_type_error: `${label} debe ser un número` })
      .int(`${label} debe ser un número entero`)
      .min(0, `${label} no puede ser negativo`)
      .max(100, `${label} parece demasiado alto`),
  );

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo no válido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const propertySchema = z.object({
  title: z.string().trim().min(10, "El título debe tener al menos 10 caracteres").max(120),
  description: z.string().trim().min(30, "La descripción debe tener al menos 30 caracteres").max(5000),
  type: z.enum(PROPERTY_TYPES, { errorMap: () => ({ message: "Selecciona el tipo de inmueble" }) }),
  operation: z.enum(OPERATIONS, { errorMap: () => ({ message: "Selecciona venta o arriendo" }) }),
  price: z.preprocess(
    (v) => (v === "" || v === undefined ? undefined : Number(v)),
    z.number({ required_error: "Ingresa el precio", invalid_type_error: "Ingresa el precio" }).positive("El precio debe ser mayor a 0"),
  ),
  adminFee: optionalNumber,
  builtArea: optionalNumber,
  privateArea: optionalNumber,
  bedrooms: requiredInt("Habitaciones"),
  bathrooms: requiredInt("Baños"),
  parking: requiredInt("Parqueaderos"),
  stratum: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().int().min(1, "Estrato entre 1 y 6").max(6, "Estrato entre 1 y 6").optional(),
  ),
  floor: optionalNumber,
  age: optionalNumber,
  city: z.string().trim().min(2, "Selecciona la ciudad"),
  neighborhood: z.string().trim().min(2, "Ingresa el barrio"),
  address: optionalText,
  latitude: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().min(-90).max(90).optional(),
  ),
  longitude: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().min(-180).max(180).optional(),
  ),
  amenities: z.array(z.string()).default([]),
  status: z.enum(["BORRADOR", "PUBLICADA"]).default("BORRADOR"),
  businessId: optionalText,
});

export type PropertyInput = z.input<typeof propertySchema>;
export type PropertyData = z.output<typeof propertySchema>;

export const statusSchema = z.enum(STATUSES);

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Ingresa el nombre del negocio").max(100),
  whatsapp: z
    .string()
    .trim()
    .refine(isValidWhatsapp, "Número de WhatsApp no válido. Ej: 300 123 4567 o 573001234567"),
  phone: optionalText,
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || z.string().email().safeParse(v).success, "Correo no válido"),
  address: optionalText,
  city: optionalText,
  description: optionalText,
});

export const userSchema = z.object({
  name: z.string().trim().min(2, "Ingresa el nombre"),
  email: z.string().trim().toLowerCase().email("Correo no válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  role: z.enum(ROLES),
  businessId: optionalText,
});

export const passwordSchema = z
  .object({
    current: z.string().min(1, "Ingresa tu contraseña actual"),
    next: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres"),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });

export const leadSchema = z.object({
  propertyId: z.number().int().positive(),
  source: z.enum(["WHATSAPP", "FORMULARIO"]),
  name: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().max(1000).optional(),
});
