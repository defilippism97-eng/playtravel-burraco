import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeatDialog } from "./seat-dialog";

const levelLabel: Record<string, string> = {
  AMATORE: "Amatore",
  INTERMEDIO: "Intermedio",
  PROFESSIONISTA: "Professionista",
};

export default async function IscrizionePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tournamentId } = await params;
  const session = await auth();
  const userId = session!.user.id;

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: {
      tables: {
        orderBy: { number: "asc" },
        include: {
          pairs: {
            include: {
              registrations: { include: { player: true } },
            },
          },
        },
      },
    },
  });
  if (!tournament) notFound();

  const rubrica = await prisma.player.findMany({
    where: { createdByUserId: userId },
    orderBy: { lastName: "asc" },
  });

  const registeredPlayerIds = new Set(
    tournament.tables.flatMap((t) =>
      t.pairs.flatMap((p) => p.registrations.map((r) => r.playerId)),
    ),
  );
  const availablePlayers = rubrica.filter((p) => !registeredPlayerIds.has(p.id));

  const pairsPerTable = Math.floor(tournament.seatsPerTable / 2);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{tournament.title}</h1>
        <p className="text-muted-foreground">
          Scegli un tavolo e una coppia libera per iscriverti.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tournament.tables.map((table) => (
          <Card key={table.id}>
            <CardHeader>
              <CardTitle className="text-base">Tavolo {table.number}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {Array.from({ length: pairsPerTable }, (_, i) => i + 1).map(
                (slot) => {
                  const pair = table.pairs.find((p) => p.slot === slot);
                  const registrations = pair?.registrations ?? [];

                  const isFree = registrations.length === 0;

                  return (
                    <div
                      key={slot}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-md border p-2 ${isFree ? "border-l-2 border-l-brand-green" : ""}`}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-muted-foreground">
                          Coppia {slot}
                        </span>
                        {isFree && (
                          <span className="flex items-center gap-1.5 text-sm text-brand-green">
                            <span className="inline-block size-1.5 rounded-full bg-brand-green" />
                            Libera
                          </span>
                        )}
                        {registrations.map((r) => (
                          <span key={r.id} className="text-sm">
                            {r.player.firstName} {r.player.lastName}{" "}
                            <Badge variant="outline" className="ml-1 text-[10px]">
                              {levelLabel[r.declaredLevel]}
                            </Badge>
                          </span>
                        ))}
                      </div>

                      {registrations.length < 2 && (
                        <SeatDialog
                          tournamentId={tournamentId}
                          tableId={table.id}
                          tableNumber={table.number}
                          slot={slot}
                          players={availablePlayers}
                          triggerLabel={
                            registrations.length === 0
                              ? "Occupa"
                              : "Unisciti come compagno"
                          }
                        />
                      )}
                    </div>
                  );
                },
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
