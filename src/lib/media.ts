import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

// Limite prudenziale per i video: non c'è transcodifica/compressione
// server-side in questo stack (richiederebbe un servizio video dedicato,
// es. Mux o Cloudinary — non ancora integrato). Blocchiamo file enormi
// piuttosto che accettarli senza controllo.
const MAX_VIDEO_BYTES = 60 * 1024 * 1024; // 60MB

export async function createMediaFromUpload(file: File, pathPrefix: string) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Upload non configurato: manca BLOB_READ_WRITE_TOKEN (Vercel Blob).",
    );
  }
  const isVideo = file.type.startsWith("video/");
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      "Video troppo pesante (max 60MB): comprimilo prima di caricarlo.",
    );
  }
  const blob = await put(`${pathPrefix}/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });
  return prisma.media.create({
    data: { url: blob.url, kind: isVideo ? "VIDEO" : "IMAGE" },
  });
}
