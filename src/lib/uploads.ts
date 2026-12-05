import "server-only";
import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function validateImage(file: File): string | null {
  if (!ALLOWED[file.type]) return `"${file.name}": solo se permiten imágenes JPG, PNG o WEBP.`;
  if (file.size > MAX_SIZE) return `"${file.name}": supera el tamaño máximo de 5 MB.`;
  return null;
}

/** Guarda la imagen en public/uploads y devuelve su URL pública (/uploads/xxx.jpg). */
export async function saveImage(file: File): Promise<string> {
  const error = validateImage(file);
  if (error) throw new Error(error);
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ALLOWED[file.type]}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}

/** Borra del disco una imagen subida. Ignora placeholders y archivos inexistentes. */
export async function deleteImage(url: string | null | undefined) {
  if (!url || !url.startsWith("/uploads/")) return;
  const file = path.join(UPLOAD_DIR, path.basename(url));
  try {
    await unlink(file);
  } catch {
    // El archivo ya no existe: no es un error
  }
}
