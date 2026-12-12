import { env } from "cloudflare:workers";
import { listar, modelo, salvar } from "@/lib/catalogo";

export const dynamic = "force-dynamic";
const resposta = (valor: unknown, status = 200) =>
  Response.json(valor, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

async function atender(req: Request) {
  if (!env.CHAVE_EQUIPE || req.headers.get("x-chave") !== env.CHAVE_EQUIPE)
    return resposta("Chave de acesso inválida.", 401);
  if (req.method === "GET") return resposta(await listar());
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return resposta("Use JSON.", 415);
  const body = await req.text();
  if (body.length > 30000) return resposta("Catálogo muito grande.", 413);
  const c = modelo.safeParse(
    await Promise.resolve()
      .then(() => JSON.parse(body))
      .catch(() => null),
  );
  if (!c.success)
    return resposta(
      "Confira o telefone com DDD, os campos e os preços dos produtos.",
      400,
    );
  const salvo = await salvar(c.data);
  return salvo
    ? resposta(salvo)
    : resposta(
        "Outra pessoa já publicou uma mudança. Recarregue a página antes de editar novamente.",
        409,
      );
}
export const GET = atender;
export const POST = atender;
