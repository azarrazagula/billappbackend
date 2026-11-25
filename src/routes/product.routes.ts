import { Router } from "express";
import prisma from "../config/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { id: "desc" } });
  res.json(products);
});

router.post("/", async (req, res) => {
  const { name, price, stock } = req.body;
  const product = await prisma.product.create({
    data: { name, price, stock: stock ?? 0 },
  });
  res.status(201).json(product);
});

export default router;
