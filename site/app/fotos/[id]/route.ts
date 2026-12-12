import { env } from "cloudflare:workers";
import { z } from "zod";
export const dynamic = "force-dynamic";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!env.BUCKET || !z.string().uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const objeto = await env.BUCKET.get("produtos/" + id);
  if (!objeto) return new Response(null, { status: 404 });
  return new Response(objeto.body as unknown as ReadableStream, {
    headers: {
      "Content-Type":
        objeto.httpMetadata?.contentType === "image/jpeg"
          ? "image/jpeg"
          : "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400, immutable",
      ETag: objeto.httpEtag,
    },
  });
}
