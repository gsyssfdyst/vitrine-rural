const $ = (s) => document.querySelector(s);
const box = $("#produtos");
let lista = [],
  atual,
  alterado = false;
function erro(msg = "") {
  $("#erro").textContent = msg;
  $("#erro").hidden = !msg;
}
const login = $("#login");
const senha = $("#senha");
const enviar = login.querySelector("[type=submit]");
function mostrarSenha(ativo) {
  senha.type = ativo ? "text" : "password";
  $("#mostrar").textContent = ativo ? "Ocultar" : "Mostrar";
}
$("#mostrar").onclick = () => mostrarSenha(senha.type === "password");
function pedirLogin() {
  $("#entrada").hidden = false;
  $("#editor").hidden = true;
  login.reset();
  mostrarSenha(false);
}
async function requisicao(url, method, dados) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
    cache: "no-store",
    credentials: "same-origin",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    if (res.status === 401 && url === "/api/catalogos" && !$("#editor").hidden)
      pedirLogin();
    const problema = new Error(
      typeof json === "string"
        ? json
        : "Serviço indisponível. Tente novamente.",
    );
    problema.status = res.status;
    throw problema;
  }
  return json;
}
const api = (dados) =>
  requisicao("/api/catalogos", dados ? "POST" : "GET", dados);
function criarLinha(p = {}) {
  if (box.children.length >= 40)
    return erro("O limite é de 40 produtos por catálogo.");
  const el = document.createElement("fieldset");
  el.className = "box produto";
  el.dataset.id = p.id || crypto.randomUUID();
  el.innerHTML = `<div class="figura"><img width="112" height="80" alt=""><select aria-label="Ilustração">
    <option value="cesta">Cesta</option><option value="banana">Banana</option><option value="tomate">Tomate</option>
    <option value="mel">Mel</option><option value="alface">Alface</option><option value="laranja">Laranja</option>
    <option value="cafe">Café</option><option value="cenoura">Cenoura</option><option value="geleia">Geleia</option></select></div>
    <label>Produto<input name="produto" required maxlength="55" placeholder="Ex. Farinha de mandioca"></label>
    <label>Categoria<input name="categoria" required maxlength="25" placeholder="Mercearia"></label>
    <label>Unidade<input name="unidade" required maxlength="24" placeholder="Pacote de 1 kg"></label>
    <label>Preço (R$)<input name="preco" inputmode="decimal" required maxlength="8" placeholder="8,50"></label>
    <div><label class="disp"><input type="checkbox"> Disponível</label><button class="remover" type="button">Remover</button></div>`;
  const select = el.querySelector("select");
  select.value = p.imagem || "cesta";
  select.onchange = () =>
    (el.querySelector("img").src = "/arte/" + select.value + ".svg");
  select.onchange();
  const [nome, categoria, unidade, preco, disp] = el.querySelectorAll("input");
  nome.value = p.nome || "";
  categoria.value = p.categoria || "";
  unidade.value = p.unidade || "";
  preco.value = p.centavos
    ? (p.centavos / 100).toFixed(2).replace(".", ",")
    : "";
  preco.pattern = "[0-9]{1,5}([.,][0-9]{1,2})?";
  preco.title = "Informe o preço em reais, por exemplo 8,50.";
  disp.checked = p.disponivel ?? true;
  el.querySelector("button").onclick = () => {
    if (nome.value && !confirm("Retirar " + nome.value + " do formulário?"))
      return;
    el.remove();
    alterado = true;
  };
  box.append(el);
  if (!p.id) {
    nome.focus();
    alterado = true;
  }
}
function abrir(c) {
  erro();
  atual = c;
  const opcoes = lista.map(
    (item) =>
      new Option(
        (item.id === "principal" ? "Principal · " : "") + item.nome,
        item.id,
      ),
  );
  if (!c.id) opcoes.push(new Option("Novo catálogo", ""));
  $("#lista").replaceChildren(...opcoes);
  $("#lista").value = c.id;
  $("#nome").value = c.nome;
  $("#telefone").value = c.whatsapp;
  box.replaceChildren();
  c.produtos.forEach(criarLinha);
  if (!c.produtos.length) criarLinha();
  $("#exemplo").hidden = !!c.revisao || !c.id;
  $("#verLink").hidden = !c.revisao;
  alterado = false;
}
function mostrarLink(c) {
  const url = location.origin + (c.id === "principal" ? "/" : "/c/" + c.id);
  $("#codigo").src = $("#baixar").href = "/qr/" + c.id;
  $("#url").value = $("#abrir").href = url;
  $("#copiar").textContent = "Copiar link";
  $("#publicado").showModal();
}
function descartar() {
  return !alterado || confirm("Descartar alterações ainda não publicadas?");
}
async function carregar() {
  lista = await api();
  $("#entrada").hidden = true;
  $("#editor").hidden = false;
  login.reset();
  mostrarSenha(false);
  if (!alterado) abrir(lista[0]);
  else erro("Sessão renovada. Confira as alterações antes de publicar.");
}
login.onsubmit = async (e) => {
  e.preventDefault();
  erro();
  enviar.disabled = true;
  try {
    await requisicao("/api/sessao", "POST", {
      login: login.elements.login.value.trim(),
      senha: senha.value,
    });
    senha.value = "";
    await carregar();
  } catch (err) {
    senha.value = "";
    mostrarSenha(false);
    erro(
      err instanceof TypeError
        ? "Confira a conexão e tente novamente."
        : err.message,
    );
    senha.focus();
  } finally {
    enviar.disabled = false;
  }
};
// Revalida a sessão ao voltar pelo histórico, inclusive em páginas restauradas.
async function restaurar() {
  enviar.disabled = true;
  try {
    await carregar();
  } catch (err) {
    if (err.status !== 401)
      erro("Não foi possível consultar o painel. Verifique a conexão.");
  } finally {
    enviar.disabled = false;
  }
}
window.addEventListener("pageshow", (e) => {
  if (e.persisted) restaurar();
});
restaurar();
$("#edicao").oninput = () => {
  alterado = true;
  erro();
};
window.addEventListener("beforeunload", (e) => {
  if (alterado) {
    e.preventDefault();
    e.returnValue = true;
  }
});
$("#lista").onchange = (e) => {
  if (!descartar()) {
    e.target.value = atual.id;
    return;
  }
  abrir(lista.find((c) => c.id === e.target.value));
};
$("#novo").onclick = () => {
  if (!descartar()) return;
  abrir({
    id: "",
    nome: "",
    revisao: 0,
    whatsapp: lista[0].whatsapp,
    produtos: [],
  });
  $("#nome").focus();
};
$("#sair").onclick = async () => {
  if (!descartar()) return;
  try {
    await requisicao("/api/sessao", "DELETE");
    alterado = false;
    pedirLogin();
    location.reload();
  } catch {
    erro(
      "Não foi possível encerrar a sessão. Confira a conexão e tente sair novamente.",
    );
  }
};
$("#adicionar").onclick = $("#mais").onclick = () => criarLinha();
$("#verLink").onclick = () => mostrarLink(atual);
$("#limparExemplo").onclick = () => {
  if (
    !confirm(
      "Remover os produtos do formulário e começar com uma linha em branco?",
    )
  )
    return;
  box.replaceChildren();
  criarLinha();
};
$("#edicao").onsubmit = async (e) => {
  e.preventDefault();
  erro();
  const produtos = Array.from(box.children, (el) => {
    const [nome, categoria, unidade, preco, disp] =
      el.querySelectorAll("input");
    return {
      id: el.dataset.id,
      nome: nome.value,
      categoria: categoria.value,
      unidade: unidade.value,
      centavos: Math.round(Number(preco.value.replace(",", ".")) * 100),
      disponivel: disp.checked,
      imagem: el.querySelector("select").value,
    };
  });
  if (!produtos.length) return erro("Adicione pelo menos um produto.");
  let whatsapp = $("#telefone").value.replace(/\D/g, "");
  if (whatsapp.length <= 11) whatsapp = "55" + whatsapp;
  if (!/^55[1-9]\d[2-9]\d{7,8}$/.test(whatsapp))
    return erro("Digite o WhatsApp brasileiro com DDD.");
  if (
    atual.id === "principal" &&
    !atual.revisao &&
    !confirm(
      "Publicar estes dados na vitrine principal? Confira se substituiu os exemplos e revisou o WhatsApp.",
    )
  )
    return;
  const dados = { ...atual, nome: $("#nome").value, whatsapp, produtos };
  const editor = $("#editor");
  editor.inert = true;
  try {
    const salvo = await api(dados);
    const idx = lista.findIndex((c) => c.id === salvo.id);
    if (idx < 0) lista.push(salvo);
    else lista[idx] = salvo;
    abrir(salvo);
    mostrarLink(salvo);
  } catch (err) {
    erro(
      err instanceof TypeError
        ? "Sem resposta. Confira a conexão e verifique a publicação antes de tentar outra vez."
        : err.message,
    );
  } finally {
    editor.inert = false;
  }
};
$(".fechar").onclick = () => $("#publicado").close();
$("#copiar").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#url").value);
    $("#copiar").textContent = "Copiado!";
  } catch {
    $("#url").select();
    $("#copiar").textContent = "Selecione o link e copie";
  }
};
