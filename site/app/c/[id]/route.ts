import { vitrine } from "@/lib/pagina";
export const dynamic = "force-dynamic";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return vitrine((await params).id);
}
