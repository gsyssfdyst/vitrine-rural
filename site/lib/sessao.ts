import { timingSafeEqual } from "node:crypto";
import { env } from "cloudflare:workers";

const duracao = 8 * 60 * 60;
const encoder = new TextEncoder();
const agora = () => Math.floor(Date.now() / 1000);
const hex = (dados: ArrayBuffer) =>
  Array.from(new Uint8Array(dados), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const bytes = (s: string) =>
  Uint8Array.from(s.match(/../g)!, (par) => parseInt(par, 16));
async function resumo(valor: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(valor)));
}
function configurado() {
  return (
    env.ADMIN_LOGIN && /^[a-f0-9]{32}:[a-f0-9]{64}$/.test(env.ADMIN_HASH || "")
  );
}
export function mesmaOrigem(req: Request) {
  const origin = req.headers.get("Origin");
  return (
    (!origin || origin === new URL(req.url).origin) &&
    req.headers.get("Sec-Fetch-Site") !== "cross-site"
  );
}
async function conferir(senha: string) {
  const [sal, esperado] = env.ADMIN_HASH!.split(":");
  const base = await crypto.subtle.importKey(
    "raw",
    encoder.encode(senha),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(sal), iterations: 100000 },
    base,
    256,
  );
  return timingSafeEqual(new Uint8Array(hash), bytes(esperado));
}
function cookie(req: Request, token: string) {
  const seguro = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return (
    "vitrine_sid=" +
    token +
    "; Path=/api; HttpOnly; SameSite=Strict; Max-Age=" +
    (token ? duracao : 0) +
    seguro
  );
}
function tokenAtual(req: Request) {
  return req.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)vitrine_sid=([a-f0-9]{64})(?:;|$)/)?.[1];
}
// Vincular ao verificador atual invalida as sessões se as credenciais mudarem.
const digest = (token: string) =>
  resumo(JSON.stringify([env.ADMIN_LOGIN, env.ADMIN_HASH, token]));
export async function autenticado(req: Request) {
  const token = tokenAtual(req);
  if (!token || !configurado()) return false;
  return !!(await env
    .DB!.prepare("SELECT 1 FROM sessoes WHERE digest=? AND expira>?")
    .bind(await digest(token), agora())
    .first());
}
export function resposta(valor: unknown, status = 200, cookieValor?: string) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (cookieValor) headers.set("Set-Cookie", cookieValor);
  return Response.json(valor, { status, headers });
}
export async function entrar(req: Request) {
  if (!configurado())
    return resposta("Acesso administrativo ainda não configurado.", 503);
  if (
    !mesmaOrigem(req) ||
    req.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return resposta("Solicitação inválida.", 403);
  if (Number(req.headers.get("content-length")) > 2048)
    return resposta("Solicitação inválida.", 413);
  const dados = await req
    .json<{ login?: string; senha?: string }>()
    .catch(() => null);
  if (
    typeof dados?.login !== "string" ||
    typeof dados.senha !== "string" ||
    dados.login.length > 100 ||
    dados.senha.length > 256
  )
    return resposta("Informe login e senha.", 400);
  const db = env.DB!,
    ag = agora();
  const origem = await resumo(
    env.ADMIN_HASH + ":" + (req.headers.get("CF-Connecting-IP") || "local"),
  );
  // Uma única instrução conta tentativas simultâneas na mesma janela.
  const linha = await db
    .prepare(
      `INSERT INTO tentativas(origem,total,ate) VALUES(?,1,?)
    ON CONFLICT(origem) DO UPDATE SET
    total=CASE WHEN ate<=? THEN 1 ELSE total+1 END,
    ate=CASE WHEN ate<=? THEN excluded.ate ELSE ate END
    RETURNING total`,
    )
    .bind(origem, ag + 600, ag, ag)
    .first<{ total: number }>();
  if (!linha || linha.total > 8)
    return resposta(
      "Muitas tentativas. Aguarde até 10 minutos para tentar novamente.",
      429,
    );
  if (!(await conferir(dados.senha)) || dados.login.trim() !== env.ADMIN_LOGIN)
    return resposta("Login ou senha incorretos.", 401);
  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const anterior = tokenAtual(req);
  await db.batch([
    db
      .prepare("DELETE FROM tentativas WHERE origem=? OR ate<=?")
      .bind(origem, ag),
    db
      .prepare("DELETE FROM sessoes WHERE expira<=? OR digest=?")
      .bind(ag, anterior ? await digest(anterior) : ""),
    db
      .prepare("INSERT INTO sessoes(digest,expira) VALUES (?,?)")
      .bind(await digest(token), ag + duracao),
  ]);
  return resposta({ ok: true }, 200, cookie(req, token));
}
export async function sair(req: Request) {
  if (!mesmaOrigem(req)) return resposta("Solicitação inválida.", 403);
  const token = tokenAtual(req);
  if (token)
    await env
      .DB!.prepare("DELETE FROM sessoes WHERE digest=?")
      .bind(await digest(token))
      .run();
  return resposta({ ok: true }, 200, cookie(req, ""));
}
