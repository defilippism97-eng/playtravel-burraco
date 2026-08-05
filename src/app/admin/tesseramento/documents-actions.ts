"use server";

import { put, del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

// Documenti ufficiali (statuto, regolamento ABI/OPES) a cui punta la
// dichiarazione di consenso nel form di tesseramento: caricati qui invece
// di restare link statici o mancanti nel codice.
export async function uploadMembershipDocument(formData: FormData) {
  await requireAdmin();
  const label = formData.get("label");
  const file = formData.get("file");
  if (typeof label !== "string" || label.trim().length === 0) {
    throw new Error("Indica un'etichetta per il documento.");
  }
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessun file selezionato.");
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Upload non configurato: manca BLOB_READ_WRITE_TOKEN.");
  }

  const blob = await put(`documenti-tesseramento/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  const last = await prisma.membershipDocument.findFirst({ orderBy: { order: "desc" } });
  await prisma.membershipDocument.create({
    data: { label: label.trim(), url: blob.url, order: (last?.order ?? -1) + 1 },
  });

  revalidatePath("/admin/tesseramento");
  revalidatePath("/unisciti-a-noi");
}

export async function deleteMembershipDocument(id: string) {
  await requireAdmin();
  const doc = await prisma.membershipDocument.findUnique({ where: { id } });
  if (!doc) return;
  await prisma.membershipDocument.delete({ where: { id } });
  await del(doc.url).catch(() => {});
  revalidatePath("/admin/tesseramento");
  revalidatePath("/unisciti-a-noi");
}
