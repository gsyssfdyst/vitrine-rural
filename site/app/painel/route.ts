import { frutas, outras } from "@/lib/ilustracoes";
function opcoes(grupo: Record<string, string>) {
  return Object.entries(grupo)
    .filter(([id]) => id !== "cesta")
    .map(([id, nome]) => `<option value="${id}">${nome}</option>`)
    .join("");
}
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
 <datalist id="categorias"></datalist>
 <template id="modelo-produto">
  <fieldset class="box produto">
    <legend class="sr">Produto</legend>
    <div class="figura">
      <div class="previa"><img width="192" height="120" alt="Prévia da imagem" loading="lazy"></div>
      <label class="ilustrar">Ilustração
        <select name="imagem">
          <option value="cesta">Cesta</option>
          <optgroup label="Frutas">${opcoes(frutas)}</optgroup>
          <optgroup label="Outros produtos">${opcoes(outras)}</optgroup>
        </select>
      </label>
      <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" hidden>
      <button class="enviar-foto secundario" type="button">
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>
        <span>Adicionar foto</span>
      </button>
      <button type="button" class="tirar-foto neutro" hidden>Remover foto</button>
      <small class="foto-status" role="status"></small>
    </div>
    <div class="dados">
      <div class="par">
        <label>Produto<input name="produto" required maxlength="55" placeholder="Ex. Manga rosa"></label>
        <label>Categoria<input name="categoria" list="categorias" autocomplete="off" required maxlength="25" placeholder="Escolha ou digite"></label>
      </div>
      <div class="precos">
        <label class="valor">Quantidade<input name="quantidade" type="text" inputmode="decimal" required maxlength="10" placeholder="500" pattern="[0-9]{1,6}([.,][0-9]{1,3})?" title="Informe uma quantidade positiva, como 1,5 ou 500"></label>
        <label>Unidade de venda<select name="medida">
          <optgroup label="Peso"><option value="kg">kg • Quilograma</option><option value="g">g • Grama</option><option value="mg">mg • Miligrama</option></optgroup>
          <optgroup label="Volume"><option value="L">L • Litro</option><option value="mL">mL • Mililitro</option></optgroup>
          <optgroup label="Outras unidades"><option>unidade</option><option>dúzia</option><option>pé</option><option>maço</option><option>penca</option><option>bandeja</option><option>caixa</option><option>pacote</option><option>pote</option></optgroup>
          <option value="livre">Personalizada</option>
        </select></label>
        <label class="personalizada" hidden>Unidade personalizada<input name="unidade" maxlength="24" placeholder="Pacote de 250 g"></label>
        <label class="preco">Preço (R$)<input name="preco" inputmode="decimal" required maxlength="8" placeholder="8,50" pattern="[0-9]{1,5}([.,][0-9]{1,2})?" title="Informe um preço positivo, como 8,50"></label>
      </div>
      <small class="porcao"></small>
      <label class="descricao-label">Descrição <span>(opcional)</span><textarea name="descricao" rows="2" maxlength="240" placeholder="Variedade, sabor, origem ou forma de apresentação"></textarea></label>
      <div class="linha acoes-produto">
        <label class="disp"><input name="disponivel" type="checkbox"> Disponível</label>
        <button class="remover" type="button">Remover produto</button>
      </div>
    </div>
  </fieldset>
 </template>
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
