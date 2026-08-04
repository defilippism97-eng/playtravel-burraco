"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function updateMediaFocalPoint(
  mediaId: string,
  focalX: number,
  focalY: number,
) {
  await requireAdmin();
  await prisma.media.update({
    where: { id: mediaId },
    data: { focalX, focalY },
  });
  revalidatePath("/", "layout");
}
