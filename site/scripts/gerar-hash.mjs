// Recebe a senha pela entrada padrão, sem incluí-la nos argumentos do processo.
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
const senha = readFileSync(0, "utf8").replace(/\r?\n$/, "");
if (!senha || senha.length > 256)
  throw Error("Informe entre 1 e 256 caracteres.");
const sal = randomBytes(16);
const hash = pbkdf2Sync(senha, sal, 100000, 32, "sha256");
console.log(sal.toString("hex") + ":" + hash.toString("hex"));
