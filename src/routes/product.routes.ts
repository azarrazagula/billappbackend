import { Router, type Response } from "express";
import { Prisma } from "../generated/prisma/client";
import prisma from "../config/prisma";

const router = Router();

type ProductFields = {
  name: string;
  images: string[];
  price: number;
  weight: string;
  ingredients: string[];
  stock: number;
};

function parseId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseProductBody(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" } as const;
  }

  const { name, images, price, weight, ingredients, stock } = body as Record<
    string,
    unknown
  >;

  if (typeof name !== "string" || name.trim() === "") {
    return { error: "name is required and must be a non-empty string" } as const;
  }
  if (!Array.isArray(images) || !images.every((i) => typeof i === "string")) {
    return { error: "images is required and must be an array of strings" } as const;
  }
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return {
      error: "price is required and must be a valid non-negative number",
    } as const;
  }
  if (typeof weight !== "string" || weight.trim() === "") {
    return {
      error: "weight is required and must be a non-empty string",
    } as const;
  }
  if (
    !Array.isArray(ingredients) ||
    !ingredients.every((i) => typeof i === "string")
  ) {
    return {
      error: "ingredients is required and must be an array of strings",
    } as const;
  }

  let parsedStock = 0;
  if (stock !== undefined) {
    if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
      return {
        error: "stock must be a non-negative integer",
      } as const;
    }
    parsedStock = stock;
  }

  return {
    data: {
      name: name.trim(),
      images,
      price,
      weight: weight.trim(),
      ingredients,
      stock: parsedStock,
    },
  } as const;
}

function parseUpdateBody(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" } as const;
  }

  const { name, images, price, weight, ingredients, stock } = body as Record<
    string,
    unknown
  >;
  const data: Partial<ProductFields> = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      return { error: "name must be a non-empty string" } as const;
    }
    data.name = name.trim();
  }
  if (images !== undefined) {
    if (!Array.isArray(images) || !images.every((i) => typeof i === "string")) {
      return { error: "images must be an array of strings" } as const;
    }
    data.images = images;
  }
  if (price !== undefined) {
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return { error: "price must be a valid non-negative number" } as const;
    }
    data.price = price;
  }
  if (weight !== undefined) {
    if (typeof weight !== "string" || weight.trim() === "") {
      return { error: "weight must be a non-empty string" } as const;
    }
    data.weight = weight.trim();
  }
  if (ingredients !== undefined) {
    if (
      !Array.isArray(ingredients) ||
      !ingredients.every((i) => typeof i === "string")
    ) {
      return { error: "ingredients must be an array of strings" } as const;
    }
    data.ingredients = ingredients;
  }
  if (stock !== undefined) {
    if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
      return { error: "stock must be a non-negative integer" } as const;
    }
    data.stock = stock;
  }

  if (Object.keys(data).length === 0) {
    return { error: "Provide at least one field to update" } as const;
  }

  return { data } as const;
}

function handleDbError(res: Response, label: string, err: unknown) {
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2025"
  ) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  console.error(`${label}:`, err);
  res.status(500).json({ error: "Database error" });
}

// POST /api/products/beeda-laddu - Add a Beeda Laddu product
router.post("/beeda-laddu", async (req, res) => {
  const result = parseProductBody(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  try {
    const product = await prisma.beedaLaddu.create({ data: result.data });
    res.status(201).json(product);
  } catch (err) {
    handleDbError(res, "Failed to create BeedaLaddu", err);
  }
});

// GET /api/products/beeda-laddu - View Beeda Laddu products
router.get("/beeda-laddu", async (_req, res) => {
  try {
    const products = await prisma.beedaLaddu.findMany({
      orderBy: { id: "desc" },
    });
    res.json(products);
  } catch (err) {
    handleDbError(res, "Failed to fetch BeedaLaddu", err);
  }
});

// PATCH /api/products/beeda-laddu/:id - Update a Beeda Laddu product
router.patch("/beeda-laddu/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const result = parseUpdateBody(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  try {
    const product = await prisma.beedaLaddu.update({
      where: { id },
      data: result.data,
    });
    res.json(product);
  } catch (err) {
    handleDbError(res, "Failed to update BeedaLaddu", err);
  }
});

// DELETE /api/products/beeda-laddu/:id - Delete a Beeda Laddu product
router.delete("/beeda-laddu/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const product = await prisma.beedaLaddu.delete({ where: { id } });
    res.json({ message: "Product deleted", product });
  } catch (err) {
    handleDbError(res, "Failed to delete BeedaLaddu", err);
  }
});

// POST /api/products/choco-beedas - Add a Choco Beedas product
router.post("/choco-beedas", async (req, res) => {
  const result = parseProductBody(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  try {
    const product = await prisma.chocoBeeda.create({ data: result.data });
    res.status(201).json(product);
  } catch (err) {
    handleDbError(res, "Failed to create ChocoBeeda", err);
  }
});

// GET /api/products/choco-beedas - View Choco Beedas products
router.get("/choco-beedas", async (_req, res) => {
  try {
    const products = await prisma.chocoBeeda.findMany({
      orderBy: { id: "desc" },
    });
    res.json(products);
  } catch (err) {
    handleDbError(res, "Failed to fetch ChocoBeeda", err);
  }
});

// PATCH /api/products/choco-beedas/:id - Update a Choco Beedas product
router.patch("/choco-beedas/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const result = parseUpdateBody(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  try {
    const product = await prisma.chocoBeeda.update({
      where: { id },
      data: result.data,
    });
    res.json(product);
  } catch (err) {
    handleDbError(res, "Failed to update ChocoBeeda", err);
  }
});

// DELETE /api/products/choco-beedas/:id - Delete a Choco Beedas product
router.delete("/choco-beedas/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const product = await prisma.chocoBeeda.delete({ where: { id } });
    res.json({ message: "Product deleted", product });
  } catch (err) {
    handleDbError(res, "Failed to delete ChocoBeeda", err);
  }
});

export default router;
