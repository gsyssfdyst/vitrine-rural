import { autenticado, mesmaOrigem, resposta } from "@/lib/sessao";
import { listar, modelo } from "@/lib/catalogo";
import { publicar } from "@/lib/fotos";

export const dynamic = "force-dynamic";
async function atender(req: Request) {
  if (!(await autenticado(req)))
    return resposta("Entre no painel para continuar.", 401);
  if (!mesmaOrigem(req)) return resposta("Solicitação inválida.", 403);
  if (req.method === "GET") return resposta(await listar());
  const tipo = req.headers.get("content-type") || "";
  if (Number(req.headers.get("content-length")) > 2200000)
    return resposta("Envio muito grande.", 413);
  let texto: string;
  const anexos = new Map<string, File>();
  if (tipo.startsWith("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) return resposta("Falha ao receber os arquivos.", 400);
    texto = String(form.get("catalogo") || "");
    for (const [campo, valor] of form.entries()) {
      if (campo === "catalogo") continue;
      const id = campo.slice(5);
      if (
        !campo.startsWith("foto:") ||
        typeof valor === "string" ||
        anexos.has(id) ||
        anexos.size >= 40
      )
        return resposta("Anexos inválidos.", 400);
      anexos.set(id, valor);
    }
  } else if (tipo.startsWith("application/json")) texto = await req.text();
  else return resposta("Formato não aceito.", 415);
  if (texto.length > 64000) return resposta("Catálogo muito grande.", 413);
  let entrada: unknown;
  try {
    entrada = JSON.parse(texto);
  } catch {
    return resposta("Dados inválidos.", 400);
  }
  const c = modelo.safeParse(entrada);
  if (!c.success)
    return resposta(
      "Confira o telefone com DDD, os campos e os preços dos produtos.",
      400,
    );
  return publicar(c.data, anexos);
}
export const GET = atender;
export const POST = atender;
