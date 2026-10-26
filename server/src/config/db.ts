import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(uri: string): Promise<boolean> {
  if (!uri) return false;

  try {
    await mongoose.connect(uri);
    isConnected = true;
    const dbName = mongoose.connection.name;
    console.log(`MongoDB connected (database: ${dbName})`);
    return true;
  } catch (err) {
    isConnected = false;
    console.warn("MongoDB connection failed, using demo data:", (err as Error).message);
    return false;
  }
}

export function dbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}

export async function disconnectDB(): Promise<void> {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
