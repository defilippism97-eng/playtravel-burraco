"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sendEmail } from "@/lib/email";
import { ApprovalStatus } from "@/generated/prisma/enums";

export async function approveUser(userId: string) {
  await requireAdmin();

  const user = await prisma.user.update({
    where: { id: userId },
    data: { approvalStatus: ApprovalStatus.APPROVED },
  });

  await sendEmail({
    to: user.email,
    subject: "Il tuo account su Playtravel Burraco è stato approvato",
    html: `<p>Ciao ${user.name},</p><p>Il tuo account è stato approvato: ora puoi accedere e iscriverti ai tornei su playtravel-burraco.it.</p>`,
    type: "approval",
    userId: user.id,
  });

  revalidatePath("/admin/utenti");
}

export async function rejectUser(userId: string) {
  await requireAdmin();

  const user = await prisma.user.update({
    where: { id: userId },
    data: { approvalStatus: ApprovalStatus.REJECTED },
  });

  await sendEmail({
    to: user.email,
    subject: "Richiesta di accesso a Playtravel Burraco non approvata",
    html: `<p>Ciao ${user.name},</p><p>La tua richiesta di accesso non è stata approvata. Per informazioni contatta l'associazione.</p>`,
    type: "rejection",
    userId: user.id,
  });

  revalidatePath("/admin/utenti");
}

export async function setAutoApprove(enabled: boolean) {
  await requireAdmin();

  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1, autoApproveSignups: enabled },
    update: { autoApproveSignups: enabled },
  });

  revalidatePath("/admin/utenti");
}
