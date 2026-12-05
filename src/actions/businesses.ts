"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isAdmin, requireAdmin, requireUser } from "@/lib/session";
import { businessSchema, passwordSchema, userSchema } from "@/lib/validations";
import { normalizeWhatsapp } from "@/lib/whatsapp";
import { deleteImage, saveImage, validateImage } from "@/lib/uploads";
import { unstable_update } from "@/auth";
import type { ActionResult } from "./properties";

type FormState = ActionResult | undefined;

function fieldErrorsOf(issues: { path: (string | number)[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}

/** Crea o actualiza un negocio. El ADMIN edita cualquiera; el NEGOCIO solo el suyo. */
export async function saveBusiness(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = (formData.get("id") as string) || null;

  if (!isAdmin(user) && (!id || id !== user.businessId)) {
    return { ok: false, error: "No tienes permiso para editar este negocio." };
  }

  const parsed = businessSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error.issues) };
  }

  const logoFile = formData.get("logo");
  const removeLogo = formData.get("removeLogo") === "on";
  const current = id ? await prisma.business.findUnique({ where: { id } }) : null;
  if (id && !current) return { ok: false, error: "Negocio no encontrado." };

  let logo = current?.logo ?? null;
  if (logoFile instanceof File && logoFile.size > 0) {
    const err = validateImage(logoFile);
    if (err) return { ok: false, error: err, fieldErrors: { logo: err } };
    const url = await saveImage(logoFile);
    await deleteImage(logo);
    logo = url;
  } else if (removeLogo) {
    await deleteImage(logo);
    logo = null;
  }

  const data = {
    name: parsed.data.name,
    whatsapp: normalizeWhatsapp(parsed.data.whatsapp),
    phone: parsed.data.phone ?? null,
    email: parsed.data.email ?? null,
    address: parsed.data.address ?? null,
    city: parsed.data.city ?? null,
    description: parsed.data.description ?? null,
    logo,
  };

  const saved = id
    ? await prisma.business.update({ where: { id }, data })
    : await prisma.business.create({ data });

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/negocio/${saved.id}`);
  revalidatePath("/", "layout");
  return { ok: true, id: saved.id, message: id ? "Negocio actualizado." : "Negocio creado." };
}

export async function toggleBusinessActive(id: string): Promise<ActionResult> {
  await requireAdmin();
  const b = await prisma.business.findUnique({ where: { id } });
  if (!b) return { ok: false, error: "Negocio no encontrado." };
  await prisma.business.update({ where: { id }, data: { active: !b.active } });
  revalidatePath("/dashboard", "layout");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = userSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error.issues) };
  }
  const { name, email, password, role, businessId } = parsed.data;
  if (role === "NEGOCIO" && !businessId) {
    return { ok: false, error: "Un usuario de negocio debe tener un negocio asignado.", fieldErrors: { businessId: "Selecciona el negocio" } };
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    return { ok: false, error: "Ya existe un usuario con ese correo.", fieldErrors: { email: "Correo ya registrado" } };
  }
  await prisma.user.create({
    data: {
      name,
      email,
      role,
      businessId: role === "NEGOCIO" ? businessId : null,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  revalidatePath("/dashboard/usuarios");
  revalidatePath("/dashboard/negocios", "layout");
  return { ok: true, message: `Usuario ${email} creado.` };
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.id === id) return { ok: false, error: "No puedes eliminar tu propio usuario." };
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return { ok: false, error: "Usuario no encontrado." };
  if (target.role === "ADMIN" && (await prisma.user.count({ where: { role: "ADMIN" } })) <= 1) {
    return { ok: false, error: "Debe existir al menos un administrador." };
  }
  await prisma.user.delete({ where: { id } });
  revalidatePath("/dashboard/usuarios");
  revalidatePath("/dashboard/negocios", "layout");
  return { ok: true };
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { ok: false, error: "Ingresa tu nombre.", fieldErrors: { name: "Ingresa tu nombre" } };
  await prisma.user.update({ where: { id: user.id }, data: { name } });
  await unstable_update({ user: { name } });
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Perfil actualizado." };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error.issues) };
  }
  const db = await prisma.user.findUnique({ where: { id: user.id } });
  if (!db || !(await bcrypt.compare(parsed.data.current, db.passwordHash))) {
    return { ok: false, error: "La contraseña actual no es correcta.", fieldErrors: { current: "Contraseña incorrecta" } };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 10) } });
  return { ok: true, message: "Contraseña actualizada." };
}
