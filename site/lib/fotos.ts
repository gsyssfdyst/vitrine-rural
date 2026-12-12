import { env } from "cloudflare:workers";
import { type Catalogo, obter, salvar } from "./catalogo";
import { resposta } from "./sessao";

const MAX_FOTO = 48 * 1024;

async function validar(f: File) {
  if (!f.size || f.size > MAX_FOTO) return false;
  const b = new Uint8Array(await f.slice(0, 16).arrayBuffer());
  const marca = String.fromCharCode(...b);
  if (f.type === "image/webp")
    return marca.startsWith("RIFF") && marca.slice(8, 15) === "WEBPVP8";
  return (
    f.type === "image/jpeg" && b[0] === 255 && b[1] === 216 && b[2] === 255
  );
}

async function remover(ids: string[]) {
  if (!ids.length || !env.BUCKET) return;
  try {
    await env.BUCKET.delete(ids.map((id) => "produtos/" + id));
  } catch {
    console.warn("Não foi possível limpar fotos sem uso.");
  }
}
const conflito = () =>
  resposta(
    "Outra pessoa já publicou uma mudança. Recarregue a página antes de editar novamente.",
    409,
  );

// O formulário envia somente as fotos alteradas. Referências existentes precisam
// pertencer ao mesmo produto e à revisão em edição.
export async function publicar(c: Catalogo, anexos: Map<string, File>) {
  const anterior = c.id ? await obter(c.id) : null;
  if ((anterior?.revisao ?? 0) !== c.revisao) return conflito();
  const antigas = new Map(anterior?.produtos.map((p) => [p.id, p.foto]));
  const produtos = new Map(c.produtos.map((p) => [p.id, p]));
  for (const p of c.produtos) {
    if (p.foto && p.foto !== antigas.get(p.id))
      return resposta("Foto inválida para este produto.", 400);
  }
  if (anexos.size && !env.BUCKET)
    return resposta("Armazenamento de fotos indisponível.", 503);
  for (const [id, f] of anexos) {
    if (!produtos.has(id) || !(await validar(f)))
      return resposta("Selecione uma foto válida e tente novamente.", 400);
  }
  const novas: string[] = [];
  try {
    for (const [id, f] of anexos) {
      const foto = crypto.randomUUID();
      await env.BUCKET!.put("produtos/" + foto, await f.arrayBuffer(), {
        httpMetadata: { contentType: f.type },
      });
      novas.push(foto);
      produtos.get(id)!.foto = foto;
    }
  } catch {
    await remover(novas);
    return resposta("Não foi possível enviar as fotos. Tente novamente.", 503);
  }
  const salvo = await salvar(c);
  if (!salvo) {
    await remover(novas);
    return conflito();
  }
  // A revisão anterior continua utilizável até a gravação ser confirmada.
  const mantidas = new Set(c.produtos.map((p) => p.foto));
  await remover(
    [...antigas.values()].filter(
      (id): id is string => !!id && !mantidas.has(id),
    ),
  );
  return resposta(salvo);
}
