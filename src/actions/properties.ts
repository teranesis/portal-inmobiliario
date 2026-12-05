"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { copyFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { isAdmin, propertyScope, requireUser, type SessionUser } from "@/lib/session";
import { propertySchema, statusSchema } from "@/lib/validations";
import { deleteImage, saveImage, validateImage } from "@/lib/uploads";
import { propertyCode } from "@/lib/utils";

export type ActionResult =
  | { ok: true; id?: number | string; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

type ImageRef = { kind: "existing"; id: string } | { kind: "new"; index: number };

async function findEditable(user: SessionUser, id: number) {
  return prisma.property.findFirst({ where: { id, ...propertyScope(user) }, include: { images: true } });
}

function revalidateAll(code?: string) {
  revalidatePath("/dashboard", "layout");
  revalidatePath("/");
  revalidatePath("/buscar");
  if (code) revalidatePath(`/inmueble/${code}`);
}

/** Crea o actualiza una propiedad junto con sus fotos y amenidades. */
export async function saveProperty(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  let raw: unknown;
  let order: ImageRef[];
  try {
    raw = JSON.parse(String(formData.get("data") ?? "{}"));
    order = JSON.parse(String(formData.get("images") ?? "[]"));
  } catch {
    return { ok: false, error: "Datos del formulario no válidos." };
  }
  const coverIndex = Number(formData.get("cover") ?? 0);
  const idValue = formData.get("id");
  const id = idValue ? Number(idValue) : null;
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  const parsed = propertySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }
  const data = parsed.data;

  for (const f of files) {
    const err = validateImage(f);
    if (err) return { ok: false, error: err };
  }
  if (data.status === "PUBLICADA" && order.length === 0) {
    return { ok: false, error: "Agrega al menos una foto para publicar la propiedad." };
  }
  if (order.length > 20) return { ok: false, error: "Máximo 20 fotos por propiedad." };

  // Negocio dueño de la propiedad
  let businessId: string | null;
  if (isAdmin(user)) {
    businessId = data.businessId ?? null;
    if (!businessId) return { ok: false, error: "Selecciona el negocio.", fieldErrors: { businessId: "Selecciona el negocio" } };
    const exists = await prisma.business.findUnique({ where: { id: businessId }, select: { id: true } });
    if (!exists) return { ok: false, error: "El negocio seleccionado no existe." };
  } else {
    businessId = user.businessId;
    if (!businessId) return { ok: false, error: "Tu usuario no está asociado a un negocio. Contacta al administrador." };
  }

  const existing = id ? await findEditable(user, id) : null;
  if (id && !existing) return { ok: false, error: "No tienes permiso para editar esta propiedad." };

  // Amenidades (se crean si no existen)
  for (const name of data.amenities) {
    await prisma.amenity.upsert({ where: { name }, update: {}, create: { name } });
  }

  const fields = {
    title: data.title,
    description: data.description,
    type: data.type,
    operation: data.operation,
    price: data.price,
    adminFee: data.adminFee ?? null,
    builtArea: data.builtArea ?? null,
    privateArea: data.privateArea ?? null,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    parking: data.parking,
    stratum: data.stratum ?? null,
    floor: data.floor ?? null,
    age: data.age ?? null,
    city: data.city,
    neighborhood: data.neighborhood,
    address: data.address ?? null,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    businessId,
    amenities: { set: data.amenities.map((name) => ({ name })) },
  };

  // Guardar fotos nuevas en disco
  const savedUrls: string[] = [];
  try {
    for (const f of files) savedUrls.push(await saveImage(f));
  } catch (e) {
    await Promise.all(savedUrls.map(deleteImage));
    return { ok: false, error: e instanceof Error ? e.message : "No se pudieron guardar las fotos." };
  }

  let property: { id: number; code: string };
  if (existing) {
    // Una propiedad vendida o pausada conserva su estado al editarla, salvo que se publique
    const status =
      data.status === "PUBLICADA" ? "PUBLICADA" : existing.status === "PUBLICADA" ? "BORRADOR" : existing.status;
    property = await prisma.property.update({ where: { id: existing.id }, data: { ...fields, status } });

    // Borrar fotos que el usuario quitó
    const keep = new Set(order.filter((o) => o.kind === "existing").map((o) => (o as { id: string }).id));
    const removed = existing.images.filter((img) => !keep.has(img.id));
    await prisma.propertyImage.deleteMany({ where: { id: { in: removed.map((r) => r.id) } } });
    await Promise.all(removed.map((r) => deleteImage(r.url)));
  } else {
    const created = await prisma.property.create({
      data: { ...fields, amenities: { connect: data.amenities.map((name) => ({ name })) }, code: `TMP-${randomUUID()}`, status: data.status },
    });
    property = await prisma.property.update({ where: { id: created.id }, data: { code: propertyCode(created.id) } });
  }

  // Orden y portada de las fotos
  const cover = coverIndex >= 0 && coverIndex < order.length ? coverIndex : 0;
  for (const [i, ref] of order.entries()) {
    if (ref.kind === "existing") {
      await prisma.propertyImage.updateMany({
        where: { id: ref.id, propertyId: property.id },
        data: { order: i, isCover: i === cover },
      });
    } else if (savedUrls[ref.index]) {
      await prisma.propertyImage.create({
        data: { propertyId: property.id, url: savedUrls[ref.index], order: i, isCover: i === cover },
      });
    }
  }

  revalidateAll(property.code);
  return { ok: true, id: property.id, message: existing ? "Propiedad actualizada." : "Propiedad creada." };
}

export async function setPropertyStatus(id: number, status: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Estado no válido." };
  const property = await findEditable(user, id);
  if (!property) return { ok: false, error: "Propiedad no encontrada." };
  if (parsed.data === "PUBLICADA" && property.images.length === 0) {
    return { ok: false, error: "Agrega al menos una foto antes de publicar." };
  }
  await prisma.property.update({ where: { id }, data: { status: parsed.data } });
  revalidateAll(property.code);
  return { ok: true };
}

export async function toggleFeatured(id: number): Promise<ActionResult> {
  const user = await requireUser();
  if (!isAdmin(user)) return { ok: false, error: "Solo el administrador puede destacar propiedades." };
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) return { ok: false, error: "Propiedad no encontrada." };
  await prisma.property.update({ where: { id }, data: { featured: !property.featured } });
  revalidateAll(property.code);
  return { ok: true };
}

export async function duplicateProperty(id: number): Promise<ActionResult> {
  const user = await requireUser();
  const source = await prisma.property.findFirst({
    where: { id, ...propertyScope(user) },
    include: { images: { orderBy: { order: "asc" } }, amenities: true },
  });
  if (!source) return { ok: false, error: "Propiedad no encontrada." };

  const { id: _id, code: _code, createdAt: _c, updatedAt: _u, images, amenities, featured: _f, status: _s, ...rest } = source;
  const copy = await prisma.property.create({
    data: {
      ...rest,
      title: `${source.title} (copia)`.slice(0, 120),
      code: `TMP-${randomUUID()}`,
      status: "BORRADOR",
      featured: false,
      amenities: { connect: amenities.map((a) => ({ id: a.id })) },
    },
  });
  await prisma.property.update({ where: { id: copy.id }, data: { code: propertyCode(copy.id) } });

  // Copiar los archivos de las fotos para que cada propiedad tenga los suyos
  const uploads = path.join(process.cwd(), "public", "uploads");
  for (const img of images) {
    let url = img.url;
    if (url.startsWith("/uploads/")) {
      const name = `${randomUUID()}${path.extname(url)}`;
      try {
        await copyFile(path.join(uploads, path.basename(url)), path.join(uploads, name));
        url = `/uploads/${name}`;
      } catch {
        continue;
      }
    }
    await prisma.propertyImage.create({ data: { propertyId: copy.id, url, order: img.order, isCover: img.isCover } });
  }

  revalidateAll();
  return { ok: true, id: copy.id, message: "Propiedad duplicada como borrador." };
}

export async function deleteProperty(id: number): Promise<ActionResult> {
  const user = await requireUser();
  const property = await findEditable(user, id);
  if (!property) return { ok: false, error: "Propiedad no encontrada." };
  await prisma.property.delete({ where: { id } });
  await Promise.all(property.images.map((img) => deleteImage(img.url)));
  revalidateAll(property.code);
  return { ok: true, message: "Propiedad eliminada." };
}
