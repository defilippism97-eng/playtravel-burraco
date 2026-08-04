"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function setMembershipApplicationStatus(
  id: string,
  status: "PENDING" | "APPROVED" | "REJECTED",
) {
  await requireAdmin();
  await prisma.membershipApplication.update({ where: { id }, data: { status } });
  revalidatePath("/admin/tesseramento");
}
