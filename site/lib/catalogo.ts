import { env } from "cloudflare:workers";
import { z } from "zod";
import { ilustracoes } from "./ilustracoes";
type Imagem = keyof typeof ilustracoes;

const campo = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\x00-\x1f]+$/);
const id = z.string().regex(/^[a-z0-9-]{1,40}$/);
const produto = z.object({
  id,
  nome: campo(55),
  unidade: campo(24),
  categoria: campo(25),
  centavos: z.number().int().min(1).max(9999999),
  imagem: z.enum(Object.keys(ilustracoes) as [Imagem, ...Imagem[]]),
  foto: z.string().uuid().optional(),
  descricao: z.string().trim().max(240).optional(),
  disponivel: z.boolean(),
});
export const modelo = z.object({
  id: z.union([z.literal("principal"), z.string().uuid(), z.literal("")]),
  revisao: z.number().int().nonnegative(),
  nome: campo(50),
  whatsapp: z.string().regex(/^55[1-9]\d[2-9]\d{7,8}$/),
  produtos: z
    .array(produto)
    .min(1)
    .max(40)
    .refine((items) => new Set(items.map((p) => p.id)).size === items.length),
});
export type Catalogo = z.infer<typeof modelo>;
type Registro = { id: string; revisao: number; dados: string };
export const abrir = ({ id, revisao, dados }: Registro): Catalogo => ({
  ...JSON.parse(dados),
  id,
  revisao,
});
export const caminho = (id: string) => (id === "principal" ? "/" : "/c/" + id);

export function exemplo(): Catalogo {
  const itens: [
    Catalogo["produtos"][number]["imagem"],
    string,
    string,
    string,
    number,
    string?,
  ][] = [
    ["banana", "Banana-prata", "1 kg", "Frutas", 650],
    ["tomate", "Tomate italiano", "1 kg", "Hortaliças", 890],
    ["mel", "Mel silvestre", "Pote de 500 g", "Artesanais", 2500],
    ["alface", "Alface crespa", "1 pé", "Hortaliças", 350],
    ["laranja", "Laranja-pera", "1 dúzia", "Frutas", 1000],
    ["cafe", "Café torrado e moído", "Pacote de 250 g", "Mercearia", 1800],
    ["cenoura", "Cenoura", "1 kg", "Hortaliças", 570],
    ["geleia", "Geleia de morango", "Pote de 200 g", "Artesanais", 1450],
    [
      "abacate",
      "Abacate",
      "1 kg",
      "Frutas",
      780,
      "Polpa cremosa para vitaminas e saladas.",
    ],
    [
      "abacaxi",
      "Abacaxi pérola",
      "1 unidade",
      "Frutas",
      650,
      "Fruta inteira, com coroa.",
    ],
    ["coco", "Coco verde", "1 unidade", "Frutas", 450],
    ["goiaba", "Goiaba vermelha", "1 kg", "Frutas", 690],
    ["limao", "Limão-taiti", "500 g", "Frutas", 350],
    ["maca", "Maçã gala", "1 kg", "Frutas", 980],
    ["mamao", "Mamão formosa", "1 kg", "Frutas", 550],
    [
      "manga",
      "Manga rosa",
      "1 kg",
      "Frutas",
      600,
      "Consulte a disponibilidade de frutas maduras ou de vez.",
    ],
    ["maracuja", "Maracujá", "1 kg", "Frutas", 950],
    ["melancia", "Melancia", "1 kg", "Frutas", 320],
    ["morango", "Morango", "250 g", "Frutas", 850, "Bandeja de 250 g."],
    ["uva", "Uva roxa", "500 g", "Frutas", 890],
  ];
  return {
    id: "principal",
    revisao: 0,
    nome: "Feira da Terra",
    whatsapp: env.WHATSAPP_PADRAO?.replace(/\D/g, "") || "",
    produtos: itens.map(
      ([imagem, nome, unidade, categoria, centavos, descricao]) => ({
        id: imagem,
        descricao,
        imagem,
        nome,
        unidade,
        categoria,
        centavos,
        disponivel: true,
      }),
    ),
  };
}
export async function obter(id: string) {
  const row = await env
    .DB!.prepare("SELECT * FROM catalogos WHERE id=?")
    .bind(id)
    .first<Registro>();
  return row ? abrir(row) : id === "principal" ? exemplo() : null;
}
export async function listar() {
  const { results } = await env
    .DB!.prepare("SELECT * FROM catalogos ORDER BY rowid")
    .all<Registro>();
  const lista = results.map(abrir);
  return [
    lista.find((c) => c.id === "principal") || exemplo(),
    ...lista.filter((c) => c.id !== "principal"),
  ];
}
// A condição na própria escrita impede duas publicações concorrentes da mesma revisão.
export async function salvar(c: Catalogo) {
  const { id, revisao, ...dados } = c;
  const novoId = id || crypto.randomUUID();
  const json = JSON.stringify(dados);
  const db = env.DB!;
  const result =
    revisao === 0
      ? await db
          .prepare(
            "INSERT INTO catalogos (id,revisao,dados) VALUES (?,1,?) ON CONFLICT(id) DO NOTHING",
          )
          .bind(novoId, json)
          .run()
      : await db
          .prepare(
            "UPDATE catalogos SET revisao=revisao+1,dados=? WHERE id=? AND revisao=?",
          )
          .bind(json, novoId, revisao)
          .run();
  return result.meta.changes
    ? { ...c, id: novoId, revisao: revisao + 1 }
    : null;
}
