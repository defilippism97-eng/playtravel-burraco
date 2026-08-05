import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime } from "@/lib/datetime";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FillBar } from "@/components/fill-bar";
import { levelLabel } from "@/lib/level";
import { ReminderButton } from "./reminder-button";
import { ShuffleTool } from "./shuffle-tool";
import { OpenPairsBoard } from "./open-pairs-board";
import { TableAssignmentBoard } from "./table-assignment-board";
import { UnassignButton } from "./unassign-button";
import { ImportPanel } from "./import-panel";

export default async function IscrittiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tournamentId } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: {
      tables: { orderBy: { number: "asc" } },
      pairs: {
        include: {
          registrations: { include: { player: true, registeredBy: true } },
          table: true,
        },
      },
    },
  });
  if (!tournament) notFound();

  const importBatchesRaw = await prisma.importBatch.findMany({
    where: { tournamentId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { pairs: true } } },
  });
  const importBatches = importBatchesRaw.map((b) => ({
    id: b.id,
    createdAt: b.createdAt,
    pairCount: b._count.pairs,
  }));

  const totalRegistrations = tournament.pairs.reduce(
    (sum, p) => sum + p.registrations.length,
    0,
  );
  const maxPairs = tournament.tableCount * 2;
  const openPairs = tournament.pairs.filter((p) => p.registrations.length === 1);
  const unplacedCompletePairs = tournament.pairs.filter(
    (p) => p.registrations.length === 2 && p.tableId === null,
  );
  const placedPairs = tournament.pairs.filter((p) => p.tableId !== null);

  const occupiedSlotKeys = new Set(
    placedPairs.map((p) => `${p.tableId}:${p.tableSlot}`),
  );
  const freeSlots = tournament.tables.flatMap((table) =>
    [1, 2]
      .filter((slot) => !occupiedSlotKeys.has(`${table.id}:${slot}`))
      .map((slot) => ({ tableId: table.id, tableNumber: table.number, tableSlot: slot })),
  );

  const buffetOptIns =
    tournament.buffetMode === "OPZIONALE"
      ? tournament.pairs
          .flatMap((p) => p.registrations)
          .filter((r) => r.buffetOptIn)
      : [];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{tournament.title}</h1>
          <p className="text-muted-foreground">
            {formatTournamentDateTime(tournament.dateTime)} · {totalRegistrations} iscritti
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={`/admin/tornei/${tournament.id}/export`}>Esporta XLSX</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`/admin/tornei/${tournament.id}/export?format=csv`}>CSV</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`/admin/tornei/${tournament.id}/contatti`}>Contatti</a>
          </Button>
        </div>
      </div>

      <FillBar current={tournament.pairs.length} max={maxPairs} label="Coppie iscritte" />

      <Card>
        <CardHeader>
          <CardTitle>Reminder</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <ReminderButton tournamentId={tournament.id} />
          {tournament.reminderSentAt && (
            <span className="text-sm text-muted-foreground">
              Ultimo invio: {formatTournamentDateTime(tournament.reminderSentAt)}
            </span>
          )}
        </CardContent>
      </Card>

      {tournament.buffetMode === "OPZIONALE" && (
        <Card>
          <CardHeader>
            <CardTitle>Adesioni buffet ({buffetOptIns.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y">
            {buffetOptIns.length === 0 && (
              <p className="py-2 text-sm text-muted-foreground">
                Nessuna adesione al buffet finora.
              </p>
            )}
            {buffetOptIns.map((r) => (
              <p key={r.id} className="py-1.5 text-sm">
                {r.player.firstName} {r.player.lastName}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Bacheca dei singoli ({openPairs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <OpenPairsBoard
            tournamentId={tournament.id}
            openPairs={openPairs.map((p) => ({
              id: p.id,
              player: {
                firstName: p.registrations[0].player.firstName,
                lastName: p.registrations[0].player.lastName,
                level: p.registrations[0].player.level,
              },
            }))}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Coppie da assegnare al tavolo ({unplacedCompletePairs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <TableAssignmentBoard
            tournamentId={tournament.id}
            unplacedPairs={unplacedCompletePairs.map((p) => ({
              id: p.id,
              fantasyName: p.fantasyName,
              players: p.registrations.map((r) => ({
                firstName: r.player.firstName,
                lastName: r.player.lastName,
                level: r.player.level,
              })),
            }))}
            freeSlots={freeSlots}
          />
        </CardContent>
      </Card>

      <ShuffleTool tournamentId={tournament.id} />

      <Card>
        <CardHeader>
          <CardTitle>Importazione partecipanti (test)</CardTitle>
        </CardHeader>
        <CardContent>
          <ImportPanel tournamentId={tournament.id} batches={importBatches} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Iscritti per tavolo</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {tournament.tables.map((table) => {
            const pairsAtTable = placedPairs.filter((p) => p.tableId === table.id);
            if (pairsAtTable.length === 0) return null;
            return (
              <div key={table.id}>
                <p className="mb-2 font-medium">Tavolo {table.number}</p>
                <div className="flex flex-col divide-y rounded-md border">
                  {pairsAtTable
                    .sort((a, b) => (a.tableSlot ?? 0) - (b.tableSlot ?? 0))
                    .map((pair) => (
                      <div key={pair.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
                        <div>
                          {pair.registrations.map((r) => (
                            <div key={r.id}>
                              <span className="font-medium">
                                {r.player.firstName} {r.player.lastName}
                              </span>{" "}
                              <span className="text-muted-foreground">
                                · {r.player.phone} · coppia {pair.tableSlot}
                              </span>{" "}
                              <Badge variant="outline">{levelLabel[r.declaredLevel]}</Badge>
                              {!r.allowReassignment && (
                                <Badge variant="secondary" className="ml-1">
                                  Non riassegnabile
                                </Badge>
                              )}
                            </div>
                          ))}
                          {pair.fantasyName && (
                            <p className="text-xs text-muted-foreground">
                              Squadra: &quot;{pair.fantasyName}&quot;
                            </p>
                          )}
                        </div>
                        <UnassignButton tournamentId={tournament.id} pairId={pair.id} />
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
          {placedPairs.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nessuna coppia ancora assegnata a un tavolo.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
