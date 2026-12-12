declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    CHAVE_EQUIPE?: string;
    WHATSAPP_PADRAO?: string;
    BUCKET?: R2Bucket;
  }
}
