// Integração exclusiva com o servidor de desenvolvimento e o bucket local.
import assert from "node:assert/strict";
const base = "http://127.0.0.1:5218";
const rota = base + "/api/catalogos";
const sessao = base + "/api/sessao";
const webp = Buffer.from(
  "UklGRjoAAABXRUJQVlA4IC4AAADQAQCdASoEAAQAAUAmJaACdLoB+AADsAD+82mX/mwIGaH0wf+mkeNI8aR8poAA",
  "base64",
);
const p = {
  id: "manga",
  nome: "Manga",
  unidade: "500 g",
  categoria: "Frutas",
  centavos: 450,
  imagem: "manga",
  disponivel: true,
  descricao: "Polpa doce & macia <teste>",
};
const dados = {
  id: "",
  nome: "Fotos locais",
  whatsapp: "5511999999999",
  revisao: 0,
  produtos: [p],
};
let headers = {};
const enviar = async (c, arquivo) => {
  const form = new FormData();
  form.append("catalogo", JSON.stringify(c));
  if (arquivo)
    form.append(
      "foto:manga",
      new Blob([arquivo], { type: "image/webp" }),
      "manga.webp",
    );
  return fetch(rota, { method: "POST", headers, body: form });
};
assert.equal((await enviar(dados, webp)).status, 401);
const r = await fetch(sessao, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ login: "teste", senha: "teste-local" }),
});
assert.equal(r.status, 200);
headers.Cookie = r.headers.get("set-cookie").split(";")[0];
try {
  assert.equal((await enviar(dados, "invalido")).status, 400);
  assert.equal(
    (await enviar(dados, Buffer.concat([webp, Buffer.alloc(49152)]))).status,
    400,
  );
  assert.equal(
    (
      await enviar({
        ...dados,
        produtos: [{ ...p, descricao: "x".repeat(241) }],
      })
    ).status,
    400,
  );
  const novo = await (await enviar(dados, webp)).json();
  assert.equal(novo.revisao, 1);
  const foto = novo.produtos[0].foto;
  const url = base + "/fotos/" + foto;
  const recurso = await fetch(url);
  assert.equal(recurso.headers.get("content-type"), "image/webp");
  assert.deepEqual(Buffer.from(await recurso.arrayBuffer()), webp);
  const html = await (await fetch(base + "/c/" + novo.id)).text();
  assert.match(html, /Polpa doce &amp; macia &lt;teste&gt;/);
  assert(html.includes("/fotos/" + foto) && html.includes("500 g"));
  assert.equal(
    (await enviar({ ...dados, produtos: novo.produtos })).status,
    400,
  );
  const editado = await (await enviar(novo)).json();
  assert.equal(editado.produtos[0].foto, foto);
  assert.equal((await enviar(novo, webp)).status, 409);
  const trocado = await (await enviar(editado, webp)).json();
  assert.notEqual(trocado.produtos[0].foto, foto);
  assert.equal((await fetch(url)).status, 404);
  const removido = await (await enviar({ ...trocado, produtos: [p] })).json();
  assert.equal(removido.produtos[0].foto, undefined);
  assert.equal(
    (await fetch(base + "/fotos/" + trocado.produtos[0].foto)).status,
    404,
  );
  console.log(
    "Envio, persistência, validação, troca e remoção de fotos verificados.",
  );
} finally {
  await fetch(sessao, { method: "DELETE", headers });
}
