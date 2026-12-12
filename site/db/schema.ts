import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const catalogos = sqliteTable("catalogos", {
  id: text("id").primaryKey(),
  revisao: integer("revisao").notNull(),
  dados: text("dados").notNull(),
});
