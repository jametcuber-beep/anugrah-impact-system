import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(uri: string): Promise<boolean> {
  if (!uri) return false;

  try {
    await mongoose.connect(uri);
    isConnected = true;
    console.log("MongoDB connected");
    return true;
  } catch (err) {
    console.warn("MongoDB connection failed, using demo data:", (err as Error).message);
    return false;
  }
}

export function dbConnected(): boolean {
  return isConnected;
}

export async function disconnectDB(): Promise<void> {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
