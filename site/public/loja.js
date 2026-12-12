import {
  normalizar,
  calcular,
  quantidade,
  reais,
  mensagem,
  endereco,
} from "./dominio.js";
const $ = (s) => document.querySelector(s);
const { chave, telefone, demo } = $("main").dataset;
const produtos = Array.from(document.querySelectorAll("article"), (el) => ({
  el,
  id: el.dataset.id,
  centavos: Number(el.dataset.preco),
  disponivel: el.dataset.ativo === "true",
  grupo: el.dataset.grupo,
  nome: el.querySelector("h3").textContent,
  descricao: el.querySelector(".descricao")?.textContent || "",
  unidade: el.querySelector(".unidade").textContent,
}));
const storage = "vitrine:" + chave + ":" + demo;
let cesta = Object.create(null);
try {
  const salvo = JSON.parse(localStorage.getItem(storage));
  for (const p of produtos)
    if (p.disponivel && quantidade(salvo?.[p.id]))
      cesta[p.id] = quantidade(salvo[p.id]);
} catch {
  /* O armazenamento pode estar indisponível no navegador interno. */
}

function seletor(p, n) {
  const div = document.createElement("div");
  div.className = "quantidade";
  div.dataset.id = p.id;
  div.innerHTML =
    '<button data-mudar="-1">−</button><strong></strong><button data-mudar="1">+</button>';
  div.firstChild.setAttribute("aria-label", "Diminuir " + p.nome);
  div.lastChild.setAttribute("aria-label", "Adicionar " + p.nome);
  div.lastChild.disabled = n === 99;
  div.querySelector("strong").textContent = n;
  return div;
}
function atualizar() {
  const pedido = calcular(produtos, cesta);
  $("#conta").textContent = pedido.conta;
  $("#status").textContent =
    `Cesta com ${pedido.conta} itens. Subtotal ${reais(pedido.total)}.`;
  for (const p of produtos.filter((p) => p.disponivel)) {
    const area = p.el.querySelector(".linha");
    if (cesta[p.id]) area.lastElementChild.replaceWith(seletor(p, cesta[p.id]));
    else {
      const btn = document.createElement("button");
      btn.className = "mais";
      btn.dataset.mudar = "1";
      btn.setAttribute("aria-label", "Adicionar " + p.nome);
      btn.textContent = "+";
      area.lastElementChild.replaceWith(btn);
    }
  }
  const itens = $("#itens");
  itens.replaceChildren();
  for (const p of pedido.linhas) {
    const row = document.createElement("div");
    row.className = "linha item";
    row.innerHTML = "<div><b></b><small></small></div><b></b>";
    row.firstChild.firstChild.textContent = p.nome;
    row.querySelector("small").textContent = p.unidade;
    row.lastChild.textContent = reais(p.valor);
    row.insertBefore(seletor(p, p.qtd), row.lastChild);
    itens.append(row);
  }
  if (!pedido.conta) itens.textContent = "Sua cesta está vazia.";
  $("#resumo").hidden = !pedido.conta;
  $("#total").textContent = reais(pedido.total);
  $("#texto").value = mensagem($("h1").textContent, pedido, demo === "true");
  $("#texto").hidden = true;
  const url = endereco(telefone, $("#texto").value);
  $("#pedir").hidden = !url || !navigator.onLine;
  $("#pedir").href = url;
  $("#copiar").textContent = "Copiar pedido";
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-mudar]");
  if (!btn) return;
  const id = btn.closest("[data-id]").dataset.id;
  const modal = $("#cesta").open;
  const n = quantidade((cesta[id] || 0) + Number(btn.dataset.mudar));
  if (n) cesta[id] = n;
  else delete cesta[id];
  try {
    localStorage.setItem(storage, JSON.stringify(cesta));
  } catch {}
  atualizar();
  const dentro = modal ? "#itens" : ".grade";
  const proximo = $(
    dentro +
      ' [data-id="' +
      id +
      '"] [data-mudar="' +
      btn.dataset.mudar +
      '"]:enabled',
  );
  (
    proximo ||
    (modal ? $("#cesta .fechar") : $('article[data-id="' + id + '"] button'))
  ).focus({ preventScroll: true });
});
function filtrar() {
  const busca = normalizar($("input[type=search]").value);
  const grupo = $("[aria-pressed=true]").dataset.filtro;
  let n = 0;
  for (const p of produtos) {
    p.el.hidden =
      !!(grupo && grupo !== p.grupo) ||
      !normalizar(p.nome + " " + p.grupo + " " + p.descricao).includes(busca);
    if (!p.el.hidden) n++;
  }
  $("#numero").textContent = n;
  $("#vazio").hidden = n !== 0;
  $("#status").textContent = n + " resultados";
}
$("input[type=search]").oninput = filtrar;
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      $("[aria-pressed=true]").setAttribute("aria-pressed", "false");
      b.setAttribute("aria-pressed", "true");
      filtrar();
    }),
);
$("#limpar").onclick = () => {
  $("input[type=search]").value = "";
  $("nav button").click();
  $("input[type=search]").focus();
};
$("#abrir").onclick = () => $("#cesta").showModal();
document
  .querySelectorAll(".fechar")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
async function copiar(el, btn) {
  try {
    await navigator.clipboard.writeText(el.value);
    btn.textContent = "Copiado!";
  } catch {
    el.hidden = false;
    el.select();
    btn.textContent = "Selecione o texto e copie";
  }
}
$("#copiar").onclick = (e) => copiar($("#texto"), e.currentTarget);
$("#partilhar").onclick = () => {
  $("#qr").src = "/qr/" + chave;
  $("#link input").value = location.origin + location.pathname;
  $("#link").showModal();
};
$("#copiarLink").onclick = (e) => copiar($("#link input"), e.currentTarget);
atualizar();

// A consulta e a cesta continuam disponíveis mesmo sem suporte ao cache offline.
import("./offline.js").catch(() => {});
function conexao() {
  $("#pedir").hidden = !navigator.onLine || !$("#pedir").getAttribute("href");
  $("#semRede").hidden = navigator.onLine;
  $("#qr").hidden = $("#link a").hidden = !navigator.onLine;
}
window.addEventListener("online", conexao);
window.addEventListener("offline", conexao);
conexao();

for (const img of document.querySelectorAll("img[data-reserva]")) {
  function substituir() {
    img.removeEventListener("error", substituir);
    img.classList.remove("fotografia");
    img.src = img.dataset.reserva;
  }
  img.addEventListener("error", substituir);
  if (img.complete && !img.naturalWidth) substituir();
}
