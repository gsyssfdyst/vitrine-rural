import { produto, lerProduto, descartarFoto } from "./produto.js";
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
    headers:
      dados instanceof FormData ? {} : { "Content-Type": "application/json" },
    body: dados instanceof FormData ? dados : JSON.stringify(dados),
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
  const el = produto(p, () => {
    alterado = true;
    erro();
  });
  box.append(el);
  if (!p.id) {
    el.querySelector("[name=produto]").focus();
    alterado = true;
  }
}
function limparProdutos() {
  for (const el of box.children) descartarFoto(el);
  box.replaceChildren();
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
  limparProdutos();
  const categorias = new Set([
    "Frutas",
    "Hortaliças",
    "Legumes",
    "Verduras",
    "Raízes",
    "Grãos",
    "Artesanais",
    "Mercearia",
    "Bebidas",
    "Doces",
    ...c.produtos.map((p) => p.categoria),
  ]);
  $("#categorias").replaceChildren(
    ...Array.from(categorias, (v) => new Option(v, v)),
  );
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
  limparProdutos();
  criarLinha();
};
$("#edicao").onsubmit = async (e) => {
  e.preventDefault();
  erro();
  if (box.querySelector("[data-processando]"))
    return erro("Aguarde a preparação das fotos antes de publicar.");
  const anexos = new FormData();
  const produtos = Array.from(box.children, (el) => lerProduto(el, anexos));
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
    $("#publicar").textContent = "Publicando…";
    anexos.append("catalogo", JSON.stringify(dados));
    const salvo = await api(anexos);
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
    $("#publicar").textContent = "Publicar e gerar link";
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
