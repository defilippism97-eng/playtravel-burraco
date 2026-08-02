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
      html: `<p>Ciao,</p><p>Ti ricordiamo che il torneo <strong>${tournament.title}</strong> si terrà ${formatTournamentDateTime(tournament.dateTime)} presso ${tournament.location} (${tournament.address}).</p><p>${tournament.format}</p>${tournament.infoText ? `<p>${tournament.infoText}</p>` : ""}<p>A presto!</p>`,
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
