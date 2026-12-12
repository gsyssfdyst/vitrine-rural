import { logo, pagina } from "@/lib/pagina";
export const dynamic = "force-dynamic";
export function GET() {
  return pagina(
    "Painel da equipe",
    `
 <header><div class="wrap barra">${logo}<a href="/">Ver vitrine</a></div></header>
 <main class="wrap painel"><section id="entrada"><div class="campo"><div class="selo">Vitrine Rural</div>
 <h1>Painel da equipe</h1><p>Publique produtos e gere o link e o QR Code de cada catálogo.</p></div>
 <form id="login" class="box" method="post" action="/api/sessao">
 <label>Login<input required name="login" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="100" placeholder="Digite seu login"></label>
 <label for="senha">Senha</label><div class="senha"><input id="senha" required type="password" name="senha" autocomplete="current-password" maxlength="256" placeholder="Digite sua senha">
 <button class="neutro" id="mostrar" type="button" aria-controls="senha">Mostrar</button></div>
 <button type="submit">Entrar no painel</button></form></section>
 <section id="editor" hidden>
 <div class="linha topo"><h1>Painel da equipe</h1><button id="sair" class="neutro">Sair</button></div>
 <div class="linha trocar"><select aria-label="Selecionar catálogo" id="lista"></select><button class="secundario" id="novo">Novo catálogo</button></div>
 <div id="exemplo" class="linha">Substitua os dados de exemplo antes de publicar na página inicial.<button id="limparExemplo" class="neutro">Limpar produtos</button></div>
 <button class="secundario" id="verLink">Ver link e QR Code</button>
 <form id="edicao"><div class="box">
 <div class="dois"><label>Nome do catálogo<input id="nome" required maxlength="50" placeholder="Nome do grupo ou da feira"></label>
 <label>WhatsApp com DDD<input id="telefone" type="tel" required maxlength="22" placeholder="(DDD) número"></label></div>
 <p>O nome e o número ficarão públicos. Use somente um contato autorizado.</p></div>
 <div class="linha topo"><h2>Produtos</h2><button type="button" id="adicionar" class="secundario">+ Adicionar produto</button></div>
 <div id="produtos"></div>
 <div class="rodape linha"><button type="button" class="secundario" id="mais">+ Produto</button><button id="publicar">Publicar e gerar link</button></div></form>
 </section>
 <p role="alert" id="erro" hidden></p></main>
 <dialog id="publicado" aria-labelledby="sucesso"><div class="linha"><h2 id="sucesso">Catálogo publicado</h2><button class="fechar" aria-label="Fechar">×</button></div>
 <p>Use o link na bio do Instagram e o QR Code nos rótulos.</p><img alt="QR Code do catálogo" width="200" height="200" id="codigo">
 <input aria-label="Link publicado" id="url" readonly><button id="copiar">Copiar link</button><a id="baixar" download="vitrine.svg">Baixar QR Code</a><a id="abrir" target="_blank" rel="noopener">Abrir catálogo</a></dialog>
 `,
    "painel",
  );
}
