import { getCloudflareContext } from "@/lib/cloudflare";

/** Sirve las fotos y logos guardados en Workers KV (solo en Cloudflare). */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const name = key.join("/");
  const media = getCloudflareContext()?.env.MEDIA;
  if (!media || !/^[\w-]+\.(jpg|png|webp)$/.test(name)) {
    return new Response("No encontrado", { status: 404 });
  }

  const { value, metadata } = await media.getWithMetadata<{ contentType?: string }>(name, { type: "arrayBuffer" });
  if (!value) return new Response("No encontrado", { status: 404 });

  return new Response(value, {
    headers: {
      "Content-Type": metadata?.contentType ?? "image/jpeg",
      // Cada archivo tiene un nombre único: se puede guardar en caché para siempre
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
