"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sendEmail } from "@/lib/email";
import { ApprovalStatus } from "@/generated/prisma/enums";
import { ApprovalEmail } from "@emails/approval-email";
import { RejectionEmail } from "@emails/rejection-email";

export async function approveUser(userId: string) {
  await requireAdmin();

  const user = await prisma.user.update({
    where: { id: userId },
    data: { approvalStatus: ApprovalStatus.APPROVED },
  });

  await sendEmail({
    to: user.email,
    subject: "Il tuo account su Playtravel Burraco è stato approvato",
    react: ApprovalEmail({ name: user.name }),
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
    react: RejectionEmail({ name: user.name }),
    type: "rejection",
    userId: user.id,
  });

  revalidatePath("/admin/utenti");
}

// Un utente con prenotazioni viaggio, persone anagrafate o iscrizioni
// torneo storiche non può essere cancellato (vincolo a livello di database,
// per non perdere in silenzio dati di prenotazione reali): l'admin viene
// avvisato con il dettaglio invece di un errore grezzo del database.
export async function deleteUser(userId: string) {
  await requireAdmin();

  const [tripBookings, players, registrations] = await Promise.all([
    prisma.tripBooking.count({ where: { bookedByUserId: userId } }),
    prisma.player.count({ where: { createdByUserId: userId } }),
    prisma.registration.count({ where: { registeredByUserId: userId } }),
  ]);
  const blockers: string[] = [];
  if (tripBookings > 0) blockers.push(`${tripBookings} prenotazioni viaggio`);
  if (players > 0) blockers.push(`${players} persone anagrafate`);
  if (registrations > 0) blockers.push(`${registrations} iscrizioni torneo storiche`);
  if (blockers.length > 0) {
    throw new Error(
      `Impossibile eliminare: questo utente ha ${blockers.join(", ")} collegate.`,
    );
  }

  await prisma.user.delete({ where: { id: userId } });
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
