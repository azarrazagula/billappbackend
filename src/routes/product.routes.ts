import { Router } from "express";
import prisma from "../config/prisma";

const router = Router();

function parseProductBody(body: unknown) {
  if (!body || typeof body !== "object") {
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
    console.error("Failed to create BeedaLaddu:", err);
    res.status(500).json({ error: "Database error" });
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
    console.error("Failed to fetch BeedaLaddu:", err);
    res.status(500).json({ error: "Database error" });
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
    console.error("Failed to create ChocoBeeda:", err);
    res.status(500).json({ error: "Database error" });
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
    console.error("Failed to fetch ChocoBeeda:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
