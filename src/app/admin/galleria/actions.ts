"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { createMediaFromUpload } from "@/lib/media";
import type { GalleryCategory } from "@/generated/prisma/enums";

export async function addGalleryPost(category: GalleryCategory, formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessun file selezionato.");
  }
  const captionRaw = formData.get("caption");
  const caption = typeof captionRaw === "string" && captionRaw.trim() ? captionRaw.trim() : undefined;

  const media = await createMediaFromUpload(file, `galleria/${category.toLowerCase()}`);
  const last = await prisma.galleryPost.findFirst({
    where: { category },
    orderBy: { order: "desc" },
  });

  await prisma.galleryPost.create({
    data: {
      category,
      mediaId: media.id,
      caption,
      order: (last?.order ?? -1) + 1,
    },
  });

  revalidatePath("/galleria");
  revalidatePath("/admin/galleria");
}

export async function removeGalleryPost(id: string) {
  await requireAdmin();
  await prisma.galleryPost.update({ where: { id }, data: { deletedAt: new Date() } });
  revalidatePath("/galleria");
  revalidatePath("/admin/galleria");
}

export async function restoreGalleryPost(id: string) {
  await requireAdmin();
  await prisma.galleryPost.update({ where: { id }, data: { deletedAt: null } });
  revalidatePath("/galleria");
  revalidatePath("/admin/galleria");
}

export async function permanentlyDeleteGalleryPost(id: string) {
  await requireAdmin();
  await prisma.galleryPost.delete({ where: { id } });
  revalidatePath("/admin/galleria");
}

export async function moveGalleryPost(id: string, direction: "up" | "down") {
  await requireAdmin();
  const item = await prisma.galleryPost.findUniqueOrThrow({ where: { id } });
  const neighbor = await prisma.galleryPost.findFirst({
    where: {
      category: item.category,
      deletedAt: null,
      order: direction === "up" ? { lt: item.order } : { gt: item.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;
  await prisma.$transaction([
    prisma.galleryPost.update({ where: { id: item.id }, data: { order: neighbor.order } }),
    prisma.galleryPost.update({ where: { id: neighbor.id }, data: { order: item.order } }),
  ]);
  revalidatePath("/galleria");
  revalidatePath("/admin/galleria");
}
