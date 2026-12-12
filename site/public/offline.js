// Não envia a cesta. O cliente decide quando retomar o pedido.
const aviso = document.createElement("p");
aviso.id = "estado-rede";
aviso.setAttribute("role", "status");
let pronta = false;
let indisponivel = false;
let caiu =
  !navigator.onLine || document.documentElement.dataset.copiaOffline === "1";
function mostrar() {
  if (caiu) {
    document.querySelector("main").prepend(aviso);
    aviso.textContent = navigator.onLine
      ? "Você está vendo uma cópia salva. Confira os preços antes de pedir. "
      : "Sem conexão. Consulte a vitrine e monte sua cesta. Os preços podem ter mudado.";
    if (navigator.onLine) {
      const link = document.createElement("a");
      link.href = location.href;
      link.textContent = "Atualizar catálogo";
      aviso.append(link);
    }
  } else {
    document.querySelector("footer").append(aviso);
    aviso.textContent = pronta
      ? "Catálogo disponível offline neste navegador."
      : indisponivel
        ? "Não foi possível salvar para acesso offline."
        : "";
  }
}
window.addEventListener("offline", () => {
  caiu = true;
  mostrar();
});
window.addEventListener("online", mostrar);
window.addEventListener("pageshow", mostrar);
mostrar();

async function preparar() {
  const sw = navigator.serviceWorker;
  sw.addEventListener("message", (e) => {
    if (e.data?.tipo !== "estado-vitrine") return;
    pronta = e.data.pronta;
    indisponivel = !pronta;
    mostrar();
  });
  await sw.register("/sw.js", { scope: "/" });
  const registro = await sw.ready;
  const imagens = [...document.querySelectorAll("article img")].map(
    (el) => new URL(el.src).pathname,
  );
  registro.active.postMessage({ tipo: "preparar-vitrine", imagens });
}
preparar().catch(() => {
  indisponivel = true;
  mostrar();
});
