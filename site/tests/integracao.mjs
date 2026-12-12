// Usa apenas a base local descartável e a chave de teste descrita no guia.
import assert from "node:assert/strict";
const base = "http://127.0.0.1:5218";
const headers = {
  "x-chave": "teste-local",
  "Content-Type": "application/json",
};
const api = base + "/api/catalogos";
const salvar = (dados) =>
  fetch(api, { method: "POST", headers, body: JSON.stringify(dados) });
assert.equal((await fetch(api)).status, 401);
assert.equal((await fetch(api, { method: "POST" })).status, 401);
const [principal] = await (await fetch(api, { headers })).json();
const c = {
  ...principal,
  id: "",
  revisao: 0,
  nome: "Grupo <teste>",
  whatsapp: "5511999999999",
};
assert.equal((await salvar({ ...c, whatsapp: "" })).status, 400);
assert.equal((await salvar({ ...c, produtos: [] })).status, 400);
const criado = await (await salvar(c)).json();
assert.equal(criado.revisao, 1);
const url = base + "/c/" + criado.id;
assert.match(await (await fetch(url)).text(), /Grupo &lt;teste&gt;/);
const nova = await (await salvar({ ...criado, nome: "Outra edição" })).json();
assert.equal(nova.revisao, 2);
assert.equal(nova.id, criado.id);
assert.equal((await salvar(criado)).status, 409);
assert.match(await (await fetch(url)).text(), /Outra edição/);
assert.equal((await fetch(base + "/c/ausente")).status, 404);
console.log("Acesso, validação, publicação, edição e conflito verificados.");
