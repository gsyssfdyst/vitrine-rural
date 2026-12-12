import { vitrine } from "@/lib/pagina";
export const dynamic = "force-dynamic";
export function GET() {
  return vitrine("principal");
}
