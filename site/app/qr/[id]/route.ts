import qr from "qrcode-generator";
import { caminho, obter } from "@/lib/catalogo";
export const dynamic = "force-dynamic";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!(await obter(id)))
    return new Response("Catálogo ausente", { status: 404 });
  const code = qr(0, "Q");
  code.addData(new URL(caminho(id), req.url).href);
  code.make();
  return new Response(code.createSvgTag(12, 48), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
      "Content-Disposition": 'inline; filename="qr-' + id + '.svg"',
    },
  });
}
