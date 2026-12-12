export const normalizar = (s) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export const reais = (n) =>
  (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const quantidade = (n) =>
  Number.isInteger(n) ? Math.max(0, Math.min(99, n)) : 0;
export function calcular(produtos, cesta) {
  const linhas = produtos
    .filter((p) => p.disponivel && quantidade(cesta[p.id]))
    .map((p) => {
      const qtd = quantidade(cesta[p.id]);
      return { ...p, qtd, valor: p.centavos * qtd };
    });
  return {
    linhas,
    total: linhas.reduce((s, p) => s + p.valor, 0),
    conta: linhas.reduce((s, p) => s + p.qtd, 0),
  };
}
export function mensagem(nome, { linhas, total }, demo) {
  if (!linhas.length) return "";
  return [
    demo
      ? "SIMULAÇÃO — produtos e preços de exemplo."
      : "Olá! Gostaria de fazer um pedido.",
    nome,
    ...linhas.map(
      (p) => `${p.qtd} × ${p.nome} (${p.unidade}) — ${reais(p.valor)}`,
    ),
    "Subtotal: " + reais(total),
    "Pode confirmar a disponibilidade e a entrega?",
  ].join("\n");
}
export function endereco(telefone, texto) {
  return /^55[1-9]\d[2-9]\d{7,8}$/.test(telefone) && texto
    ? "https://wa.me/" + telefone + "?text=" + encodeURIComponent(texto)
    : "";
}
