/**
 * Normaliza un número de WhatsApp a formato internacional solo con dígitos.
 * - "300 123 4567"      -> "573001234567"
 * - "+57 300-123-4567"  -> "573001234567"
 * - "573001234567"      -> "573001234567"
 */
export function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/\D/g, "");
  // Celular colombiano de 10 dígitos sin indicativo
  if (/^3\d{9}$/.test(digits)) return `57${digits}`;
  return digits;
}

/**
 * Válido si es un celular colombiano (57 + 3XXXXXXXXX)
 * o un número internacional de 8 a 15 dígitos que no empieza por 0.
 */
export function isValidWhatsapp(input: string): boolean {
  const n = normalizeWhatsapp(input);
  if (n.startsWith("57")) return /^573\d{9}$/.test(n);
  return /^[1-9]\d{7,14}$/.test(n);
}

export function formatWhatsapp(n: string): string {
  const m = n.match(/^57(\d{3})(\d{3})(\d{4})$/);
  return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : `+${n}`;
}

export function buildWhatsappUrl(
  number: string,
  property: { code: string; title: string },
  propertyUrl: string,
): string {
  const text = `Hola, estoy interesado en el inmueble ${property.code} - ${property.title} que vi en el portal. ${propertyUrl}`;
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(text)}`;
}
