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
import { ReminderButton } from "./reminder-button";
import { ShuffleTool } from "./shuffle-tool";

const levelLabel: Record<string, string> = {
  AMATORE: "Amatore",
  INTERMEDIO: "Intermedio",
  PROFESSIONISTA: "Professionista",
};

export default async function IscrittiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tournamentId } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: {
      tables: {
        orderBy: { number: "asc" },
        include: {
          pairs: {
            include: {
              registrations: {
                include: { player: true, registeredBy: true },
              },
            },
          },
        },
      },
    },
  });
  if (!tournament) notFound();

  const totalRegistrations = tournament.tables.reduce(
    (sum, t) => sum + t.pairs.reduce((s, p) => s + p.registrations.length, 0),
    0,
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{tournament.title}</h1>
        <p className="text-muted-foreground">
          {formatTournamentDateTime(tournament.dateTime)} · {totalRegistrations}{" "}
          iscritti
        </p>
      </div>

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

      <ShuffleTool tournamentId={tournament.id} />

      <Card>
        <CardHeader>
          <CardTitle>Iscritti per tavolo</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {tournament.tables.map((table) => {
            const registrations = table.pairs.flatMap((p) =>
              p.registrations.map((r) => ({ ...r, slot: p.slot })),
            );
            if (registrations.length === 0) return null;
            return (
              <div key={table.id}>
                <p className="mb-2 font-medium">Tavolo {table.number}</p>
                <div className="flex flex-col divide-y rounded-md border">
                  {registrations
                    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm"
                      >
                        <div>
                          <span className="font-medium">
                            {r.player.firstName} {r.player.lastName}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            · {r.player.phone} · coppia {r.slot}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {levelLabel[r.declaredLevel]}
                          </Badge>
                          {!r.allowReassignment && (
                            <Badge variant="secondary">Non riassegnabile</Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            iscritto da {r.registeredBy.name}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
          {totalRegistrations === 0 && (
            <p className="text-sm text-muted-foreground">
              Nessuna iscrizione ancora.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
