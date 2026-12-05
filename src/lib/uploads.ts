import "server-only";
import { getCloudflareContext } from "./cloudflare";

/**
 * Almacenamiento de fotos y logos.
 * - En local: archivos en public/uploads, servidos como /uploads/<archivo>.
 * - En Cloudflare: Workers KV (binding MEDIA), servidos como /media/<archivo>
 *   por la ruta src/app/media/[...key]/route.ts.
 */

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export function validateImage(file: File): string | null {
  if (!ALLOWED[file.type]) return `"${file.name}": solo se permiten imágenes JPG, PNG o WEBP.`;
  if (file.size > MAX_SIZE) return `"${file.name}": supera el tamaño máximo de 5 MB.`;
  return null;
}

function newName(ext: string) {
  return `${globalThis.crypto.randomUUID()}.${ext}`;
}

function extOf(url: string) {
  return url.split(".").pop()?.toLowerCase() ?? "jpg";
}

function baseName(url: string) {
  return url.split("/").pop() ?? "";
}

async function localDir() {
  const path = await import("path");
  return path.join(process.cwd(), "public", "uploads");
}

async function writeBytes(name: string, bytes: ArrayBuffer): Promise<string> {
  const media = getCloudflareContext()?.env.MEDIA;
  if (media) {
    await media.put(name, bytes, { metadata: { contentType: CONTENT_TYPES[extOf(name)] ?? "application/octet-stream" } });
    return `/media/${name}`;
  }
  const [{ mkdir, writeFile }, path] = await Promise.all([import("fs/promises"), import("path")]);
  const dir = await localDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(bytes));
  return `/uploads/${name}`;
}

async function readBytes(url: string): Promise<ArrayBuffer | null> {
  if (url.startsWith("/media/")) {
    const media = getCloudflareContext()?.env.MEDIA;
    return media ? media.get(baseName(url), { type: "arrayBuffer" }) : null;
  }
  if (url.startsWith("/uploads/")) {
    try {
      const [{ readFile }, path] = await Promise.all([import("fs/promises"), import("path")]);
      const buf = await readFile(path.join(await localDir(), baseName(url)));
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
    } catch {
      return null;
    }
  }
  return null;
}

/** Guarda la imagen y devuelve su URL pública. */
export async function saveImage(file: File): Promise<string> {
  const error = validateImage(file);
  if (error) throw new Error(error);
  return writeBytes(newName(ALLOWED[file.type]), await file.arrayBuffer());
}

/**
 * Copia una imagen subida (para duplicar propiedades) y devuelve la nueva URL.
 * Las imágenes de ejemplo (/placeholders/...) se comparten sin copiar.
 */
export async function copyImage(url: string): Promise<string | null> {
  if (!url.startsWith("/uploads/") && !url.startsWith("/media/")) return url;
  const bytes = await readBytes(url);
  if (!bytes) return null;
  return writeBytes(newName(extOf(url)), bytes);
}

/** Borra una imagen subida. Ignora placeholders y archivos inexistentes. */
export async function deleteImage(url: string | null | undefined) {
  if (!url) return;
  try {
    if (url.startsWith("/media/")) {
      await getCloudflareContext()?.env.MEDIA?.delete(baseName(url));
    } else if (url.startsWith("/uploads/")) {
      const [{ unlink }, path] = await Promise.all([import("fs/promises"), import("path")]);
      await unlink(path.join(await localDir(), baseName(url)));
    }
  } catch {
    // El archivo ya no existe: no es un error
  }
}
