import { obter, type Catalogo } from "./catalogo";

const icones = {
  sacola: "M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4",
  busca: "M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  folha: "M4 20 15 9M6 18C-2 5 14 6 20 3c0 10-2 19-14 15Z",
  compartilhar: "M9 8 12 5l3 3m-3-3v10M7 11H4v10h16V11h-3",
  painel: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  whats:
    "M4 17a9.5 9.5 0 1 1 3 3l-5 2 2-5ZM9 7l-1 1q-1 2 2 5t5 3l1-1-2-2-1 1q-2-1-3-3l1-1Z",
};
export const icon = (tipo: keyof typeof icones) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icones[tipo]}"/></svg>`;
export const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const logo =
  '<a class="logo" href="/"><img width="41" height="41" src="/favicon.svg" alt="">Vitrine Rural</a>';
export function pagina(titulo: string, conteudo: string, script: string) {
  return new Response(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)} · Vitrine Rural</title><link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/estilo.css">${script === "painel" ? '<link rel="stylesheet" href="/painel.css">' : ""}
  ${script === "loja" ? '<link rel="modulepreload" href="/dominio.js">' : ""}
  <script type="module" src="/${script}.js"></script></head><body>${conteudo}</body></html>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy":
          "default-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
      },
    },
  );
}
function cartao(p: Catalogo["produtos"][number], i: number) {
  const nome = esc(p.nome);
  const src = p.foto ? "/fotos/" + p.foto : "/arte/" + p.imagem + ".svg";
  return `<article data-id="${p.id}" data-preco="${p.centavos}" data-grupo="${esc(p.categoria)}" data-ativo="${p.disponivel}">
    <div class="arte ${p.imagem}"><img src="${src}" ${p.foto ? `class="fotografia" data-reserva="/arte/${p.imagem}.svg"` : ""} width="240" height="160" alt="" fetchpriority="low" ${i > 3 ? 'loading="lazy"' : ""}></div>
    <div class="info"><h3>${nome}</h3><span class="unidade">${esc(p.unidade)}</span>
    ${p.descricao ? `<p class="descricao">${esc(p.descricao)}</p>` : ""}
    <div class="linha"><b>${(p.centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</b>
    ${p.disponivel ? `<button class="mais" aria-label="Adicionar ${nome}" data-mudar="1">+</button>` : "<small>Esgotado</small>"}</div></div>
  </article>`;
}
export async function vitrine(id: string) {
  const c = await obter(id);
  if (!c) return new Response("Catálogo não encontrado.", { status: 404 });
  const grupos = [...new Set(c.produtos.map((p) => p.categoria))];
  return pagina(
    c.nome,
    `
  <header><div class="wrap barra">${logo}<div class="acoes">
  <button class="neutro" id="partilhar" aria-label="Compartilhar catálogo">${icon("compartilhar")}<span>Compartilhar</span></button>
  <button id="abrir">${icon("sacola")} Minha cesta <em id="conta">0</em></button></div></div></header>
  <main class="wrap" data-chave="${c.id}" data-telefone="${c.whatsapp}" data-demo="${!c.revisao}">
    <section class="campo"><div class="selo">${icon("folha")} Agricultura familiar</div>
    <h1>${esc(c.nome)}</h1><p>Escolha seus produtos e faça o pedido pelo WhatsApp.</p>
    ${!c.revisao ? '<span class="demo">Catálogo de demonstração</span>' : ""}</section>
    <div class="linha titulo"><h2>Produtos <span id="numero">${c.produtos.length}</span></h2>
    <label class="busca">${icon("busca")}<input type="search" placeholder="Buscar produtos" aria-label="Buscar produtos"></label></div>
    <nav aria-label="Categorias"><button aria-pressed="true" data-filtro="">Todos</button>${grupos.map((g) => `<button data-filtro="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}</nav>
    <section class="grade" aria-label="Produtos">${c.produtos.map(cartao).join("")}</section>
    <div id="vazio" hidden><h3>Nenhum produto encontrado</h3><button id="limpar">Limpar filtros</button></div>
    <noscript>Ative o JavaScript para montar a cesta.${c.whatsapp ? ` <a href="https://wa.me/${c.whatsapp}">Conversar pelo WhatsApp</a>` : ""}</noscript>
  </main>
  <footer class="wrap linha"><span>Vitrine Rural · Agricultura familiar</span><a href="/painel">${icon("painel")} Painel da equipe</a></footer>
  <dialog id="cesta" aria-labelledby="ct"><div class="linha"><h2 id="ct">Minha cesta</h2><button class="fechar" aria-label="Fechar">×</button></div>
    <div id="itens"></div><div id="resumo"><div class="linha soma"><b>Subtotal</b><b id="total"></b></div>
    <p>${!c.revisao ? "Esta é uma simulação com preços de exemplo. " : ""}Confirme a disponibilidade e a entrega na conversa.</p>
    <p id="semRede" role="status" hidden>Sem conexão. Você pode copiar o pedido. Quando o sinal voltar, confira os preços antes de abrir o WhatsApp.</p>
    <a class="botao" id="pedir" target="_blank" rel="noopener noreferrer">${icon("whats")} ${c.revisao ? "Pedir pelo WhatsApp" : "Simular no WhatsApp"}</a>
    <button class="secundario" id="copiar">Copiar pedido</button><textarea id="texto" aria-label="Texto do pedido" hidden readonly></textarea></div>
    <button class="neutro fechar">Continuar escolhendo</button></dialog>
  <dialog id="link" aria-labelledby="lt"><div class="linha"><h2 id="lt">Compartilhar catálogo</h2><button class="fechar" aria-label="Fechar">×</button></div>
  <img id="qr" width="208" height="208" alt="QR Code do catálogo"><input readonly aria-label="Link do catálogo"><button id="copiarLink">Copiar link</button><a download="vitrine.svg" href="/qr/${c.id}">Baixar QR Code</a></dialog>
  <div class="sr" role="status" id="status"></div>`,
    "loja",
  );
}
