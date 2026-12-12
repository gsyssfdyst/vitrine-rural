declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    ADMIN_LOGIN?: string;
    ADMIN_HASH?: string;
    WHATSAPP_PADRAO?: string;
    BUCKET?: R2Bucket;
  }
}
