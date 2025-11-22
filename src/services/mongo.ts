import mongoose from "mongoose";
import { env } from "../config/env";

let isConnected = false;

export async function connectMongo(): Promise<typeof mongoose> {
  if (isConnected) {
    return mongoose;
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI);
  isConnected = true;
  return mongoose;
}

export async function disconnectMongo(): Promise<void> {
  if (!isConnected) {
    return;
  }
  await mongoose.disconnect();
  isConnected = false;
}

