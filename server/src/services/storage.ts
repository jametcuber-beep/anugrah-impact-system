import { randomBytes } from "crypto";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../uploads");

function extensionFor(mime: string) {
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("mp4")) return "mp4";
  return "bin";
}

function s3Settings() {
  const bucket = process.env.AWS_S3_BUCKET?.trim() || "";
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim() || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim() || "";
  const region = process.env.AWS_REGION?.trim() || "ap-southeast-1";
  if (!bucket || !accessKeyId || !secretAccessKey) return null;
  return { bucket, accessKeyId, secretAccessKey, region };
}

export function describeStorage() {
  const settings = s3Settings();
  return settings ? `S3 uploads: ${settings.bucket} (${settings.region})` : "S3 uploads off — files stay in /uploads";
}

async function saveToS3(key: string, body: Buffer, mime: string) {
  const settings = s3Settings();
  if (!settings) return null;
  try {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: settings.region,
      credentials: {
        accessKeyId: settings.accessKeyId,
        secretAccessKey: settings.secretAccessKey,
      },
    });
    await client.send(
      new PutObjectCommand({
        Bucket: settings.bucket,
        Key: key,
        Body: body,
        ContentType: mime,
      })
    );
    const publicBase = process.env.AWS_S3_PUBLIC_URL?.replace(/\/$/, "");
    return publicBase
      ? `${publicBase}/${key}`
      : `https://${settings.bucket}.s3.${settings.region}.amazonaws.com/${key}`;
  } catch (err) {
    console.warn("S3 upload unavailable, saving locally:", (err as Error).message);
    return null;
  }
}

export async function persistDataUrl(value: unknown, hint = "file"): Promise<unknown> {
  if (typeof value !== "string" || !value.startsWith("data:")) return value;
  const match = value.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return value;
  const mime = match[1];
  const body = Buffer.from(match[2], "base64");
  const safeHint = hint.replace(/[^\w.-]+/g, "_").slice(0, 40) || "file";
  const name = `${Date.now()}-${randomBytes(4).toString("hex")}-${safeHint}.${extensionFor(mime)}`;
  const key = `uploads/${name}`;
  await saveToS3(key, body, mime);
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, name), body);
  return `/uploads/${name}`;
}

/** Read a file back from S3 when it is no longer on this machine's disk. */
export async function openStoredUpload(name: string) {
  const settings = s3Settings();
  const safe = path.basename(name);
  if (!settings || !safe || safe !== name) return null;
  try {
    const { S3Client, GetObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: settings.region,
      credentials: {
        accessKeyId: settings.accessKeyId,
        secretAccessKey: settings.secretAccessKey,
      },
    });
    const object = await client.send(new GetObjectCommand({ Bucket: settings.bucket, Key: `uploads/${safe}` }));
    if (!object.Body) return null;
    return {
      mime: object.ContentType || "application/octet-stream",
      body: object.Body as NodeJS.ReadableStream,
    };
  } catch {
    return null;
  }
}
