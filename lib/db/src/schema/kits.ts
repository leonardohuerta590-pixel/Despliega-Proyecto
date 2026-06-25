import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kitsTable = pgTable("kits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  kitCode: text("kit_code"),
  status: text("status").notNull().default("pending"),
  boxTypeName: text("box_type_name").notNull(),
  boxTypeDimensions: text("box_type_dimensions").notNull(),
  boxTypeDescription: text("box_type_description").notNull().default(""),
  finalLocationPasillo: text("final_location_pasillo").notNull(),
  finalLocationRack: text("final_location_rack").notNull(),
  finalLocationNivel: text("final_location_nivel").notNull(),
  finalLocationDescripcion: text("final_location_descripcion").notNull().default(""),
  archived: boolean("archived").notNull().default(false),
  assembleHidden: boolean("assemble_hidden").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertKitSchema = createInsertSchema(kitsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKit = z.infer<typeof insertKitSchema>;
export type Kit = typeof kitsTable.$inferSelect;

export const kitProductsTable = pgTable("kit_products", {
  id: serial("id").primaryKey(),
  kitId: integer("kit_id").notNull().references(() => kitsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sku: text("sku").notNull(),
  qty: integer("qty").notNull().default(1),
  locationPasillo: text("location_pasillo").notNull(),
  locationRack: text("location_rack").notNull(),
  locationNivel: text("location_nivel").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertKitProductSchema = createInsertSchema(kitProductsTable).omit({ id: true });
export type InsertKitProduct = z.infer<typeof insertKitProductSchema>;
export type KitProduct = typeof kitProductsTable.$inferSelect;
