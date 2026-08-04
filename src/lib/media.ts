import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

export async function createMediaFromUpload(file: File, pathPrefix: string) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Upload non configurato: manca BLOB_READ_WRITE_TOKEN (Vercel Blob).",
    );
  }
  const blob = await put(`${pathPrefix}/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });
  return prisma.media.create({
    data: { url: blob.url },
  });
}
