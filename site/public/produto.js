// O original permanece no aparelho. A vitrine recebe só uma cópia reduzida.
const maxBytes = 48 * 1024;
async function reduzir(arquivo) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type))
    throw Error("Escolha uma foto JPG, PNG ou WebP.");
  if (arquivo.size > 15 * 1024 * 1024)
    throw Error("Escolha uma foto de até 15 MB.");
  const original = new Image();
  const url = URL.createObjectURL(arquivo);
  try {
    original.src = url;
    try {
      await original.decode();
    } catch {
      throw Error("Não foi possível ler a foto. Escolha outro arquivo.");
    }
    const tela = document.createElement("canvas");
    const ctx = tela.getContext("2d");
    const lado = Math.max(original.naturalWidth, original.naturalHeight);
    for (const limite of [720, 560, 420, 320]) {
      const fator = Math.min(1, limite / lado);
      tela.width = Math.max(1, Math.round(original.naturalWidth * fator));
      tela.height = Math.max(1, Math.round(original.naturalHeight * fator));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, tela.width, tela.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(original, 0, 0, tela.width, tela.height);
      for (const qualidade of [0.8, 0.6]) {
        const gerar = (tipo) =>
          new Promise((resolve) => tela.toBlob(resolve, tipo, qualidade));
        let foto = await gerar("image/webp");
        if (foto?.type !== "image/webp") foto = await gerar("image/jpeg");
        if (foto?.size && foto.size <= maxBytes) return foto;
      }
    }
    throw Error(
      "Não foi possível reduzir esta foto. Escolha uma imagem menor.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

const fotos = new WeakMap();
const campo = (el, nome) => el.querySelector('[name="' + nome + '"]');
const plural = {
  unidade: "unidades",
  dúzia: "dúzias",
  pé: "pés",
  maço: "maços",
  penca: "pencas",
  bandeja: "bandejas",
  caixa: "caixas",
  pacote: "pacotes",
  pote: "potes",
};
function porcao(el) {
  const unidade = campo(el, "medida").value;
  if (unidade === "livre") return campo(el, "unidade").value.trim();
  const valor = campo(el, "quantidade").value.trim().replace(".", ",");
  return (
    valor +
    " " +
    (Number(valor.replace(",", ".")) > 1 ? plural[unidade] || unidade : unidade)
  );
}
function medidas(el, texto) {
  const qtd = campo(el, "quantidade"),
    medida = campo(el, "medida"),
    livre = campo(el, "unidade"),
    preco = campo(el, "preco");
  const partes = /^(\d{1,6}(?:[.,]\d{1,3})?) (.+)$/.exec(texto || "1 kg");
  const opcao =
    partes &&
    Array.from(medida.options).find(
      (o) =>
        o.value !== "livre" &&
        (o.value === partes[2] || plural[o.value] === partes[2]),
    );
  qtd.value = opcao ? partes[1] : "1";
  medida.value = opcao ? opcao.value : "livre";
  livre.value = opcao ? "" : texto;
  function atualizar() {
    const fora = medida.value === "livre";
    el.querySelector(".valor").hidden = qtd.disabled = fora;
    el.querySelector(".personalizada").hidden = livre.disabled = !fora;
    livre.required = fora;
    qtd.setCustomValidity(
      Number(qtd.value.replace(",", ".")) > 0
        ? ""
        : "Informe uma quantidade maior que zero.",
    );
    preco.setCustomValidity(
      Number(preco.value.replace(",", ".")) > 0
        ? ""
        : "Informe um preço maior que zero.",
    );
    const unidade = porcao(el);
    el.querySelector(".porcao").textContent = unidade.trim()
      ? "O preço informado vale por " + unidade + "."
      : "Informe a apresentação do produto.";
  }
  el.querySelector(".precos").oninput = atualizar;
  medida.onchange = atualizar;
  atualizar();
}

export function descartarFoto(el) {
  const url = fotos.get(el)?.url;
  if (url) URL.revokeObjectURL(url);
  fotos.delete(el);
}
export function produto(p, mudou) {
  const el = document
    .querySelector("#modelo-produto")
    .content.firstElementChild.cloneNode(true);
  el.dataset.id = p.id || crypto.randomUUID();
  const nome = campo(el, "produto"),
    categoria = campo(el, "categoria");
  const imagem = campo(el, "imagem"),
    foto = campo(el, "foto");
  const previa = el.querySelector("img"),
    botao = el.querySelector(".enviar-foto");
  const remover = el.querySelector(".tirar-foto"),
    status = el.querySelector(".foto-status");
  nome.value = p.nome || "";
  categoria.value = p.categoria || "";
  campo(el, "preco").value = p.centavos
    ? (p.centavos / 100).toFixed(2).replace(".", ",")
    : "";
  campo(el, "descricao").value = p.descricao || "";
  campo(el, "disponivel").checked = p.disponivel ?? true;
  medidas(el, p.unidade);
  imagem.value = p.imagem || "cesta";
  if (p.foto) el.dataset.foto = p.foto;
  function exibir() {
    const nova = fotos.get(el);
    const src =
      nova?.url || (el.dataset.foto ? "/fotos/" + el.dataset.foto : null);
    previa.src = src || "/arte/" + imagem.value + ".svg";
    previa.classList.toggle("real", !!src);
    el.querySelector(".ilustrar").hidden = !!src;
    remover.hidden = !src;
    botao.querySelector("span").textContent = src
      ? "Trocar foto"
      : "Adicionar foto";
    status.textContent = nova
      ? "Foto reduzida para " + Math.ceil(nova.blob.size / 1024) + " KiB."
      : src
        ? "Foto publicada."
        : "JPG, PNG ou WebP até 15 MB.";
  }
  let sugestao = "";
  imagem.onchange = () => {
    const item = imagem.selectedOptions[0];
    if (item.parentElement.label === "Frutas") {
      if (!nome.value || nome.value === sugestao)
        nome.value = sugestao = item.textContent;
      if (!categoria.value) categoria.value = "Frutas";
    }
    exibir();
  };
  botao.onclick = () => foto.click();
  foto.onchange = async () => {
    const arquivo = foto.files[0];
    if (!arquivo) return;
    foto.value = "";
    botao.disabled = remover.disabled = true;
    status.textContent = "Preparando foto…";
    el.dataset.processando = "1";
    try {
      const blob = await reduzir(arquivo);
      if (!el.isConnected) return;
      descartarFoto(el);
      fotos.set(el, { blob, url: URL.createObjectURL(blob) });
      exibir();
      mudou();
    } catch (err) {
      status.textContent = err.message;
    } finally {
      botao.disabled = remover.disabled = false;
      delete el.dataset.processando;
    }
  };
  remover.onclick = () => {
    descartarFoto(el);
    delete el.dataset.foto;
    exibir();
    mudou();
  };
  el.querySelector(".remover").onclick = () => {
    if (nome.value && !confirm("Retirar " + nome.value + " do formulário?"))
      return;
    descartarFoto(el);
    el.remove();
    mudou();
  };
  exibir();
  return el;
}

export function lerProduto(el, anexos) {
  const id = el.dataset.id;
  const nova = fotos.get(el);
  if (nova)
    anexos.append(
      "foto:" + id,
      nova.blob,
      nova.blob.type === "image/webp" ? "produto.webp" : "produto.jpg",
    );
  return {
    id,
    nome: campo(el, "produto").value,
    categoria: campo(el, "categoria").value,
    unidade: porcao(el),
    centavos: Math.round(
      Number(campo(el, "preco").value.replace(",", ".")) * 100,
    ),
    descricao: campo(el, "descricao").value.trim(),
    disponivel: campo(el, "disponivel").checked,
    imagem: campo(el, "imagem").value,
    foto: el.dataset.foto,
  };
}
