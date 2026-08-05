"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { ensureMembershipForDate } from "@/lib/membership";

export async function setMembershipApplicationStatus(
  id: string,
  status: "PENDING" | "APPROVED" | "REJECTED",
) {
  await requireAdmin();
  const application = await prisma.membershipApplication.findUniqueOrThrow({ where: { id } });

  await prisma.$transaction(async (tx) => {
    await tx.membershipApplication.update({ where: { id }, data: { status } });

    // All'approvazione, se la domanda è collegata a un account, il
    // tesseramento diventa un periodo di copertura reale (dalla data di
    // oggi), con la stessa regola della "tessera corta" usata ovunque.
    if (status === "APPROVED" && application.status !== "APPROVED" && application.userId) {
      const now = new Date();
      await ensureMembershipForDate(tx, application.userId, now, now, "APPLICATION");
    }
  });

  revalidatePath("/admin/tesseramento");
}
