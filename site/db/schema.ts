import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const catalogos = sqliteTable("catalogos", {
  id: text("id").primaryKey(),
  revisao: integer("revisao").notNull(),
  dados: text("dados").notNull(),
});

export const sessoes = sqliteTable("sessoes", {
  digest: text("digest").primaryKey(),
  expira: integer("expira").notNull(),
});
export const tentativas = sqliteTable("tentativas", {
  origem: text("origem").primaryKey(),
  total: integer("total").notNull(),
  ate: integer("ate").notNull(),
});
