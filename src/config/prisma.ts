import "dotenv/config";
import fs from "fs";
import path from "path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const caPath = path.join(process.cwd(), "certs", "supabase-ca.crt");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  ssl: fs.existsSync(caPath) ? { ca: fs.readFileSync(caPath, "utf8") } : undefined,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
