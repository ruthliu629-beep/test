/**
 * Abstract image storage layer.
 *
 * MVP implementation writes to the local filesystem and serves via a
 * Next.js API route. For production, swap to Vercel Blob, S3, or any
 * provider that returns a publicly accessible URL.
 */

import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import { join, extname } from "path";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");

/**
 * Upload an image buffer and return a publicly accessible URL.
 */
export async function uploadImage(
  buffer: Buffer,
  originalName: string,
): Promise<string> {
  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext = extname(originalName) || ".jpg";
  const filename = `${randomUUID()}${ext}`;
  const filepath = join(UPLOAD_DIR, filename);

  await writeFile(filepath, buffer);

  // In local dev, images are served from /uploads/<filename>
  // In production with Vercel Blob / S3, this would return the full CDN URL
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${baseUrl}/uploads/${filename}`;
}
