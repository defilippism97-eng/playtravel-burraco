import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FillBar } from "@/components/fill-bar";
import { RegistrationDialog } from "./registration-dialog";
import { MyPairs } from "./my-pairs";
import { SinglesBoard } from "./singles-board";

export default async function IscrizionePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tournamentId } = await params;
  const session = await auth();
  const userId = session!.user.id;

  const me = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { phone: true },
  });
  if (!me.phone) {
    redirect(
      `/account/completa-profilo?callbackUrl=${encodeURIComponent(`/tornei/${tournamentId}/iscrizione`)}`,
    );
  }

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
  });
  if (!tournament) notFound();

  const [rubrica, pairs] = await Promise.all([
    prisma.player.findMany({
      where: { createdByUserId: userId },
      orderBy: { lastName: "asc" },
    }),
    prisma.pair.findMany({
      where: { tournamentId },
      include: {
        registrations: { include: { player: true } },
      },
    }),
  ]);

  const registeredPlayerIds = new Set(
    pairs.flatMap((p) => p.registrations.map((r) => r.playerId)),
  );
  const availablePlayers = rubrica.filter((p) => !registeredPlayerIds.has(p.id));

  const myRegistrationPairIds = new Set(
    pairs
      .filter((p) => p.registrations.some((r) => r.registeredByUserId === userId))
      .map((p) => p.id),
  );
  const myPairs = pairs.filter((p) => myRegistrationPairIds.has(p.id));
  const myOpenPairs = myPairs.filter((p) => p.registrations.length === 1);
  const otherOpenPairs = pairs.filter(
    (p) => p.registrations.length === 1 && !myRegistrationPairIds.has(p.id),
  );

  const myOpenPairIds = myOpenPairs.map((p) => p.id);
  const [sentProposals, receivedProposalsRaw] = await Promise.all([
    myOpenPairIds.length
      ? prisma.pairingProposal.findMany({
          where: { fromPairId: { in: myOpenPairIds }, status: "PENDING" },
        })
      : Promise.resolve([]),
    myOpenPairIds.length
      ? prisma.pairingProposal.findMany({
          where: { toPairId: { in: myOpenPairIds }, status: "PENDING" },
          include: { fromPair: { include: { registrations: { include: { player: true } } } } },
        })
      : Promise.resolve([]),
  ]);
  const proposedToPairIds = new Set(sentProposals.map((p) => p.toPairId));

  const maxPairs = tournament.tableCount * 2;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{tournament.title}</h1>
        <p className="text-muted-foreground">
          Iscriviti come coppia o da solo — l&apos;abbinamento ai tavoli
          spetta all&apos;organizzazione.
        </p>
        <div className="mt-3">
          <FillBar current={pairs.length} max={maxPairs} label="Coppie iscritte" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Le tue coppie</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <MyPairs
            tournamentId={tournamentId}
            showBuffetOptIn={tournament.buffetMode === "OPZIONALE"}
            pairs={myPairs.map((p) => ({
              id: p.id,
              fantasyName: p.fantasyName,
              placed: p.tableId !== null,
              registrations: p.registrations.map((r) => ({
                id: r.id,
                firstName: r.player.firstName,
                lastName: r.player.lastName,
                declaredLevel: r.declaredLevel,
                allowReassignment: r.allowReassignment,
                buffetOptIn: r.buffetOptIn,
                mine: r.registeredByUserId === userId,
              })),
            }))}
          />
          <RegistrationDialog
            tournamentId={tournamentId}
            players={availablePlayers}
            showBuffetOptIn={tournament.buffetMode === "OPZIONALE"}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bacheca dei singoli</CardTitle>
        </CardHeader>
        <CardContent>
          <SinglesBoard
            tournamentId={tournamentId}
            myOpenPairs={myOpenPairs.map((p) => ({
              id: p.id,
              player: {
                firstName: p.registrations[0].player.firstName,
                lastName: p.registrations[0].player.lastName,
              },
            }))}
            otherOpenPairs={otherOpenPairs.map((p) => ({
              id: p.id,
              player: {
                firstName: p.registrations[0].player.firstName,
                lastName: p.registrations[0].player.lastName,
                level: p.registrations[0].player.level,
              },
              alreadyProposed: proposedToPairIds.has(p.id),
            }))}
            receivedProposals={receivedProposalsRaw.map((rp) => ({
              id: rp.id,
              fromPlayer: {
                firstName: rp.fromPair.registrations[0].player.firstName,
                lastName: rp.fromPair.registrations[0].player.lastName,
                level: rp.fromPair.registrations[0].player.level,
              },
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
