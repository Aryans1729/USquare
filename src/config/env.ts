import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().min(1),
  CHAIN_RPC_URL: z.string().min(1),
  PRIVATE_KEY: z.string().min(1),
  CONTRACT_ADDRESS: z.string().min(1),
  CHAIN_ID: z.coerce.number().default(11155111),
  CONFIRMATIONS: z.coerce.number().default(1),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten());
  throw new Error("Invalid environment configuration");
}

export const env = parsed.data;

