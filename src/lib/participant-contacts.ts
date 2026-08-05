import { prisma } from "@/lib/prisma";

export type ParticipantContact = {
  registrationId: string;
  name: string;
  phone: string;
  level: string;
  email: string | null;
  fantasyName: string | null;
  quotaCents: number | null;
};

// Elenco contatti "umano", separato dall'export XLSX per il gestionale
// esterno (formato colonne vincolato — vedi export-tournament.ts): qui
// serve solo all'associazione per scrivere/chiamare i partecipanti.
export async function buildParticipantContacts(
  tournamentId: string,
): Promise<ParticipantContact[]> {
  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    select: { feeTournamentCents: true, feeBuffetCents: true, buffetMode: true },
  });

  const registrations = await prisma.registration.findMany({
    where: { tournamentId },
    include: { player: true, pair: true, registeredBy: true },
    orderBy: { createdAt: "asc" },
  });

  return registrations.map((r) => {
    const base = tournament.feeTournamentCents ?? 0;
    const buffetIncluded =
      tournament.buffetMode === "OBBLIGATORIO" ||
      (tournament.buffetMode === "OPZIONALE" && r.buffetOptIn);
    const buffet = buffetIncluded ? (tournament.feeBuffetCents ?? 0) : 0;
    const hasAnyFee = tournament.feeTournamentCents != null || buffetIncluded;

    return {
      registrationId: r.id,
      name: `${r.player.firstName} ${r.player.lastName}`,
      phone: r.player.phone,
      level: r.declaredLevel,
      email: r.registeredBy?.email ?? null,
      fantasyName: r.pair.fantasyName,
      quotaCents: hasAnyFee ? base + buffet : null,
    };
  });
}
