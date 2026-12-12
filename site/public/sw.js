// O cache contém apenas vitrines públicas e os recursos declarados aqui.
const PREFIXO = "vitrine-rural-publico-";
const CACHE = PREFIXO + "v2";
const BASE = [
  "/estilo.css",
  "/loja.js",
  "/dominio.js",
  "/offline.js",
  "/campo.svg",
  "/favicon.svg",
];
const catalogo = (p) =>
  p === "/" || /^\/c\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(p);
const foto = (p) => /^\/fotos\/[a-f0-9-]{36}$/.test(p);
const arte = (p) => /^\/arte\/[a-z0-9-]+\.svg$/.test(p);
self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) {
        if (k.startsWith(PREFIXO) && k !== CACHE) await caches.delete(k);
      }
      await self.clients.claim();
    })(),
  ),
);

async function guardar(path, resposta) {
  if (
    resposta.status !== 200 ||
    resposta.redirected ||
    resposta.type !== "basic"
  )
    return false;
  const tipo = resposta.headers.get("Content-Type") || "";
  if (catalogo(path)) {
    if (
      !tipo.includes("text/html") ||
      !(await resposta.clone().text()).includes(
        '<main class="wrap" data-chave=',
      )
    )
      return false;
  } else if (foto(path)) {
    if (!/^image\/(webp|jpeg)/.test(tipo)) return false;
  } else if (!/javascript|text\/css|image\/svg/i.test(tipo)) return false;
  await (await caches.open(CACHE)).put(path, resposta);
  return true;
}

// A primeira navegação normalmente acontece antes da instalação do worker.
// O cliente pede para completar somente os arquivos ausentes daquele catálogo.
self.addEventListener("message", (e) => {
  if (!e.source?.url) return;
  const url = new URL(e.source.url);
  if (url.origin !== self.location.origin || !catalogo(url.pathname)) return;
  // Não force a transferência das fotos abaixo da área visível.
  if (e.data?.tipo === "foto-carregada" && foto(e.data.path)) {
    const path = e.data.path;
    e.waitUntil(
      (async () => {
        if (!(await (await caches.open(CACHE)).match(path)))
          await guardar(path, await fetch(path, { cache: "force-cache" }));
      })().catch(() => {}),
    );
    return;
  }
  if (e.data?.tipo !== "preparar-vitrine") return;
  const imagens = Array.isArray(e.data.imagens)
    ? e.data.imagens.filter(arte).slice(0, 40)
    : [];
  e.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE);
        const arquivos = [...new Set([url.pathname, ...BASE, ...imagens])];
        const salvos = await Promise.all(
          arquivos.map(async (path) => {
            if (await cache.match(path)) return true;
            return guardar(path, await fetch(path, { credentials: "omit" }));
          }),
        );
        e.source.postMessage({
          tipo: "estado-vitrine",
          pronta: salvos.every(Boolean),
        });
      } catch {
        e.source.postMessage({ tipo: "estado-vitrine", pronta: false });
      }
    })(),
  );
});

async function copia(resposta, path) {
  if (!catalogo(path)) return resposta;
  const texto = (await resposta.text()).replace(
    "<html ",
    '<html data-copia-offline="1" ',
  );
  const headers = new Headers(resposta.headers);
  for (const nome of ["content-encoding", "content-length", "etag"])
    headers.delete(nome);
  return new Response(texto, { headers });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  const path = url.pathname;
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (
    catalogo(path)
      ? req.mode !== "navigate"
      : !BASE.includes(path) && !arte(path) && !foto(path)
  )
    return;

  // Priorize a rede. Com sinal intermitente, devolva a cópia após 5 s
  // e permita que a requisição em curso atualize a próxima visita.
  const salvo = caches
    .open(CACHE)
    .then((c) => c.match(path))
    .catch(() => null);
  const rede = fetch(req);
  e.waitUntil(
    rede
      .then(async (resposta) => {
        if (resposta.status === 404 || resposta.status === 410) {
          await (await caches.open(CACHE)).delete(path);
        } else {
          await guardar(path, resposta.clone());
        }
      })
      .catch(() => {}),
  );
  e.respondWith(
    (async () => {
      const fallback = async () => {
        const anterior = await salvo;
        return anterior ? copia(anterior, path) : rede;
      };
      let timer;
      try {
        const limite = new Promise((resolve) => {
          timer = setTimeout(() => resolve(null), 5000);
        });
        const resposta = await Promise.race([rede, limite]);
        return !resposta || resposta.status >= 500 ? fallback() : resposta;
      } catch {
        return fallback();
      } finally {
        clearTimeout(timer);
      }
    })(),
  );
});
