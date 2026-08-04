import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toLocalDateTimeInput } from "@/lib/datetime";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TournamentForm } from "../tournament-form";
import { PosterUpload } from "./poster-upload";
import { StatusActions } from "./status-actions";

export default async function AdminTorneoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [tournament, directoryVenues] = await Promise.all([
    prisma.tournament.findUnique({
      where: { id },
      include: { posterMedia: true, venue: true },
    }),
    prisma.venue.findMany({
      where: { savedToDirectory: true, archivedAt: null },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!tournament) notFound();

  // La sede attuale del torneo deve comparire nel picker anche se nel
  // frattempo è stata archiviata o non era salvata in rubrica (indirizzo
  // ad-hoc), altrimenti il form la mostrerebbe come non selezionata.
  const venues = directoryVenues.some((v) => v.id === tournament.venueId)
    ? directoryVenues
    : [tournament.venue, ...directoryVenues];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{tournament.title}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href={`/tornei/${tournament.id}`} target="_blank">
            Vedi pagina pubblica
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stato e iscritti</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <StatusActions tournamentId={tournament.id} status={tournament.status} />
          <Button asChild size="sm" variant="secondary" className="self-start">
            <Link href={`/admin/tornei/${tournament.id}/iscritti`}>
              Gestisci iscritti, shuffle e reminder
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Locandina</CardTitle>
        </CardHeader>
        <CardContent>
          <PosterUpload
            tournamentId={tournament.id}
            poster={tournament.posterMedia}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dettagli</CardTitle>
        </CardHeader>
        <CardContent>
          <TournamentForm
            defaultValues={{
              title: tournament.title,
              dateTime: toLocalDateTimeInput(tournament.dateTime),
              venueId: tournament.venueId,
              timeSlot: tournament.timeSlot,
              format: tournament.format,
              teamFormat: tournament.teamFormat,
              schedule: tournament.schedule ?? "",
              infoText: tournament.infoText ?? "",
              feeTournament:
                tournament.feeTournamentCents != null
                  ? (tournament.feeTournamentCents / 100).toFixed(2)
                  : "",
              feeBuffet:
                tournament.feeBuffetCents != null
                  ? (tournament.feeBuffetCents / 100).toFixed(2)
                  : "",
              buffetMode: tournament.buffetMode,
              tableCount: tournament.tableCount,
            }}
            tournamentId={tournament.id}
            venues={venues}
            submitLabel="Salva modifiche"
          />
        </CardContent>
      </Card>
    </div>
  );
}
