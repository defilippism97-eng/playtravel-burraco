"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sendEmail } from "@/lib/email";
import { formatTournamentDateTime } from "@/lib/datetime";
import {
  buildShuffleProposal,
  applyShuffleProposal,
  type ShuffleProposal,
} from "@/lib/shuffle";
import { assignPairToTable, unassignPairFromTable } from "@/lib/table-assignment";
import { adminMergePairs } from "@/lib/booking";
import { ReminderEmail } from "@emails/reminder-email";

export async function previewShuffle(tournamentId: string): Promise<ShuffleProposal> {
  await requireAdmin();
  return buildShuffleProposal(tournamentId);
}

export async function confirmShuffle(
  tournamentId: string,
  groups: { tableId: string; slot: number; registrationIds: string[] }[],
) {
  await requireAdmin();
  await applyShuffleProposal(tournamentId, groups);
  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
  revalidatePath(`/tornei/${tournamentId}`);
  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
}

export async function sendReminder(tournamentId: string) {
  await requireAdmin();

  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    include: { venue: true },
  });

  const registrations = await prisma.registration.findMany({
    where: { tournamentId },
    include: { registeredBy: true },
  });
  const emails = [...new Set(registrations.map((r) => r.registeredBy.email))];

  let successCount = 0;
  for (const email of emails) {
    const ok = await sendEmail({
      to: email,
      subject: `Promemoria torneo: ${tournament.title}`,
      react: ReminderEmail({
        title: tournament.title,
        dateTimeFormatted: formatTournamentDateTime(tournament.dateTime),
        location: tournament.venue.name,
        address: tournament.venue.address,
        format: tournament.format,
        infoText: tournament.infoText,
      }),
      type: "reminder",
      tournamentId,
    });
    if (ok) successCount++;
  }

  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { reminderSentAt: new Date() },
  });

  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
  return { sent: successCount, total: emails.length };
}

// --- Assegnazione tavoli e bacheca singoli (vista admin) ---

export async function assignPairToTableAction(
  tournamentId: string,
  pairId: string,
  tableId: string,
  tableSlot: number,
) {
  await requireAdmin();
  await assignPairToTable(pairId, tableId, tableSlot);
  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
}

export async function unassignPairFromTableAction(tournamentId: string, pairId: string) {
  await requireAdmin();
  await unassignPairFromTable(pairId);
  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
}

export async function adminMergePairsAction(
  tournamentId: string,
  fromPairId: string,
  toPairId: string,
) {
  await requireAdmin();
  await adminMergePairs(fromPairId, toPairId);
  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
}

export async function adminCancelPairAction(tournamentId: string, pairId: string) {
  await requireAdmin();
  await prisma.pair.delete({ where: { id: pairId } });
  revalidatePath(`/admin/tornei/${tournamentId}/iscritti`);
}
