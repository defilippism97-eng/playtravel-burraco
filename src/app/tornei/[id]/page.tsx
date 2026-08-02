import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { formatTournamentDateTime } from "@/lib/datetime";
import {
  googleCalendarUrl,
  googleMapsEmbedSrc,
  googleMapsSearchUrl,
} from "@/lib/tournament-links";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function TorneoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [tournament, session] = await Promise.all([
    prisma.tournament.findUnique({
      where: { id },
      include: { pairs: { where: { tableId: { not: null } } } },
    }),
    auth(),
  ]);

  if (!tournament) notFound();
  const isAdmin = session?.user?.role === "ADMIN";
  if (tournament.status !== "PUBLISHED" && !isAdmin) notFound();

  const totalPairSlots = tournament.tableCount * Math.floor(tournament.seatsPerTable / 2);
  const occupiedPairSlots = tournament.pairs.length;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      {tournament.status !== "PUBLISHED" && (
        <Badge variant="secondary" className="self-start">
          Anteprima admin — torneo non ancora pubblicato
        </Badge>
      )}

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative aspect-3/4 w-full max-w-[220px] shrink-0 overflow-hidden rounded-lg border bg-muted">
          {tournament.posterImageUrl ? (
            <Image
              src={tournament.posterImageUrl}
              alt={`Locandina ${tournament.title}`}
              fill
              className="object-cover"
              sizes="220px"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
              {tournament.title}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <h1 className="text-2xl font-semibold">{tournament.title}</h1>
          <p className="text-muted-foreground">
            {formatTournamentDateTime(tournament.dateTime)}
          </p>
          <p className="font-medium">{tournament.location}</p>
          <p className="text-sm text-muted-foreground">{tournament.address}</p>

          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <a
                href={googleCalendarUrl(tournament)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Aggiungi al calendario
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a
                href={googleMapsSearchUrl(tournament.address)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Indicazioni stradali
              </a>
            </Button>
          </div>

          <div className="mt-2">
            <Button asChild>
              <Link href={`/tornei/${tournament.id}/iscrizione`}>
                Iscriviti al torneo
              </Link>
            </Button>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={`inline-block size-1.5 rounded-full ${occupiedPairSlots < totalPairSlots ? "bg-brand-green" : "bg-brand-red"}`}
              />
              {occupiedPairSlots} / {totalPairSlots} coppie iscritte
              {occupiedPairSlots < totalPairSlots ? " · posti liberi" : " · al completo"}
            </p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="mb-1 text-lg font-medium">Tipologia torneo</h2>
        <p className="whitespace-pre-wrap text-sm">{tournament.format}</p>
      </section>

      {tournament.infoText && (
        <section>
          <h2 className="mb-1 text-lg font-medium">Altre informazioni</h2>
          <p className="whitespace-pre-wrap text-sm">{tournament.infoText}</p>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-lg font-medium">Come arrivare</h2>
        <div className="overflow-hidden rounded-lg border">
          <iframe
            title="Mappa location torneo"
            src={googleMapsEmbedSrc(tournament.address)}
            className="h-64 w-full"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
}
