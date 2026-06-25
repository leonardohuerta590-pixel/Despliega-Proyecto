import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, kitsTable, kitProductsTable } from "@workspace/db";
import {
  CreateKitBody,
  UpdateKitBody,
  AddKitProductBody,
  UpdateKitProductBody,
  ListKitsResponse,
  GetKitResponse,
  UpdateKitProductResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function kitRow(row: typeof kitsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    kitCode: row.kitCode ?? null,
    status: row.status,
    boxType: {
      name: row.boxTypeName,
      dimensions: row.boxTypeDimensions,
      description: row.boxTypeDescription,
    },
    finalLocation: {
      pasillo: row.finalLocationPasillo,
      rack: row.finalLocationRack,
      nivel: row.finalLocationNivel,
      descripcion: row.finalLocationDescripcion,
    },
    archived: row.archived,
    assembleHidden: row.assembleHidden,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function productRow(row: typeof kitProductsTable.$inferSelect) {
  return {
    id: row.id,
    kitId: row.kitId,
    name: row.name,
    sku: row.sku,
    qty: row.qty,
    location: {
      pasillo: row.locationPasillo,
      rack: row.locationRack,
      nivel: row.locationNivel,
    },
    sortOrder: row.sortOrder,
  };
}

router.get("/kits", async (req, res): Promise<void> => {
  const kits = await db.select().from(kitsTable).orderBy(kitsTable.createdAt);
  res.json(ListKitsResponse.parse(kits.map(kitRow)));
});

router.post("/kits", async (req, res): Promise<void> => {
  const parsed = CreateKitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const d = parsed.data;
  const [kit] = await db.insert(kitsTable).values({
    name: d.name,
    kitCode: d.kitCode ?? null,
    status: "pending",
    boxTypeName: d.boxTypeName,
    boxTypeDimensions: d.boxTypeDimensions,
    boxTypeDescription: d.boxTypeDescription ?? "",
    finalLocationPasillo: d.finalLocationPasillo,
    finalLocationRack: d.finalLocationRack,
    finalLocationNivel: d.finalLocationNivel,
    finalLocationDescripcion: d.finalLocationDescripcion ?? "",
  }).returning();
  res.status(201).json(kitRow(kit));
});

router.get("/kits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [kit] = await db.select().from(kitsTable).where(eq(kitsTable.id, id));
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }

  const products = await db.select().from(kitProductsTable)
    .where(eq(kitProductsTable.kitId, id))
    .orderBy(kitProductsTable.sortOrder);

  res.json(GetKitResponse.parse({ ...kitRow(kit), products: products.map(productRow) }));
});

router.patch("/kits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateKitBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const d = parsed.data;
  const updates: Partial<typeof kitsTable.$inferInsert> = {};
  if (d.name !== undefined) updates.name = d.name;
  if (d.kitCode !== undefined) updates.kitCode = d.kitCode;
  if (d.status !== undefined) updates.status = d.status;
  if (d.boxTypeName !== undefined) updates.boxTypeName = d.boxTypeName;
  if (d.boxTypeDimensions !== undefined) updates.boxTypeDimensions = d.boxTypeDimensions;
  if (d.boxTypeDescription !== undefined) updates.boxTypeDescription = d.boxTypeDescription;
  if (d.finalLocationPasillo !== undefined) updates.finalLocationPasillo = d.finalLocationPasillo;
  if (d.finalLocationRack !== undefined) updates.finalLocationRack = d.finalLocationRack;
  if (d.finalLocationNivel !== undefined) updates.finalLocationNivel = d.finalLocationNivel;
  if (d.finalLocationDescripcion !== undefined) updates.finalLocationDescripcion = d.finalLocationDescripcion;
  if (d.archived !== undefined) updates.archived = d.archived;
  if (d.assembleHidden !== undefined) updates.assembleHidden = d.assembleHidden;

  const [kit] = await db.update(kitsTable).set(updates).where(eq(kitsTable.id, id)).returning();
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }

  res.json(kitRow(kit));
});

router.delete("/kits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [kit] = await db.delete(kitsTable).where(eq(kitsTable.id, id)).returning();
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }

  res.sendStatus(204);
});

router.post("/kits/:id/complete", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [kit] = await db.update(kitsTable)
    .set({ status: "completed" })
    .where(eq(kitsTable.id, id))
    .returning();
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }

  res.json(kitRow(kit));
});

router.post("/kits/:id/products", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [kit] = await db.select().from(kitsTable).where(eq(kitsTable.id, id));
  if (!kit) { res.status(404).json({ error: "Kit not found" }); return; }

  const parsed = AddKitProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const d = parsed.data;
  const [product] = await db.insert(kitProductsTable).values({
    kitId: id,
    name: d.name,
    sku: d.sku,
    qty: d.qty,
    locationPasillo: d.locationPasillo,
    locationRack: d.locationRack,
    locationNivel: d.locationNivel,
    sortOrder: d.sortOrder ?? 0,
  }).returning();

  res.status(201).json(UpdateKitProductResponse.parse(productRow(product)));
});

router.patch("/kits/:id/products/:productId", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const rawPid = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const id = parseInt(rawId, 10);
  const productId = parseInt(rawPid, 10);
  if (isNaN(id) || isNaN(productId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateKitProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const d = parsed.data;
  const updates: Partial<typeof kitProductsTable.$inferInsert> = {};
  if (d.name !== undefined) updates.name = d.name;
  if (d.sku !== undefined) updates.sku = d.sku;
  if (d.qty !== undefined) updates.qty = d.qty;
  if (d.locationPasillo !== undefined) updates.locationPasillo = d.locationPasillo;
  if (d.locationRack !== undefined) updates.locationRack = d.locationRack;
  if (d.locationNivel !== undefined) updates.locationNivel = d.locationNivel;
  if (d.sortOrder !== undefined) updates.sortOrder = d.sortOrder;

  const [product] = await db.update(kitProductsTable)
    .set(updates)
    .where(eq(kitProductsTable.id, productId))
    .returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  res.json(UpdateKitProductResponse.parse(productRow(product)));
});

router.delete("/kits/:id/products/:productId", async (req, res): Promise<void> => {
  const rawPid = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const productId = parseInt(rawPid, 10);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.delete(kitProductsTable).where(eq(kitProductsTable.id, productId)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  res.sendStatus(204);
});

export default router;
