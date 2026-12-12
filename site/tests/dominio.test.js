import test from "node:test";
import assert from "node:assert/strict";
import {
  calcular,
  normalizar,
  endereco,
  mensagem,
  quantidade,
} from "../public/dominio.js";

const itens = [
  {
    id: "cafe",
    nome: "Café & cacau",
    unidade: "250 g",
    centavos: 1035,
    disponivel: true,
  },
  { id: "mel", nome: "Mel", unidade: "Pote", centavos: 1234, disponivel: true },
  { id: "pera", centavos: 999, disponivel: false },
];
test("busca insensível a acentos", () =>
  assert.equal(normalizar(" CAFÉ "), "cafe"));
test("limites da quantidade", () => {
  assert.deepEqual(
    [-1, 0, 2, 3.5, 100, "3", null].map(quantidade),
    [0, 0, 2, 0, 99, 0, 0],
  );
});
test("reconcilia removidos, esgotados e preços atuais", () => {
  const pedido = calcular(itens, { cafe: 2, mel: 1, pera: 1, antigo: 5 });
  assert.equal(pedido.conta, 3);
  assert.equal(pedido.linhas.length, 2);
  assert.equal(pedido.total, 3304);
});
test("cesta vazia e telefone ausente não abrem conversa", () => {
  assert.equal(mensagem("Loja", calcular(itens, {}), false), "");
  assert.equal(endereco("", "pedido"), "");
  assert.equal(endereco("5511999999999", ""), "");
});
test("a URL preserva caracteres, quantidades, unidade e destinatário", () => {
  const pedido = calcular(itens, { cafe: 2 });
  const texto = mensagem("Grupo #1", pedido, false);
  const url = new URL(endereco("5511999999999", texto));
  assert.equal(url.origin + url.pathname, "https://wa.me/5511999999999");
  assert.equal(url.searchParams.get("text"), texto);
  assert.match(texto, /2 × Café & cacau \(250 g\)/);
  assert.match(texto, /20,70/);
  assert.match(mensagem("Teste", pedido, true), /^SIMULAÇÃO/);
});
