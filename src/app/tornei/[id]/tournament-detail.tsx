import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { formatTournamentDateTime } from "@/lib/datetime";
import { FocalImage } from "@/components/focal-image";
import {
  googleCalendarUrl,
  googleMapsEmbedSrc,
  googleMapsSearchUrl,
} from "@/lib/tournament-links";
import { venueLabel, timeSlotLabel } from "@/lib/tournament-venue";
import {
  computeTournamentBadge,
  tournamentBadgeLabel,
} from "@/lib/tournament-status";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FillBar } from "@/components/fill-bar";
import { Lightbox } from "@/components/lightbox";
import { formatEuro } from "@/lib/currency";

const badgeClass: Record<string, string> = {
  aperte: "bg-brand-green text-brand-cream hover:bg-brand-green",
  "sold-out": "bg-muted-foreground text-background hover:bg-muted-foreground",
  chiuse: "bg-brand-red text-brand-cream hover:bg-brand-red",
};

export async function TournamentDetail({ id }: { id: string }) {
  const [tournament, session] = await Promise.all([
    prisma.tournament.findUnique({
      where: { id },
      include: {
        pairs: true,
        posterMedia: true,
        venue: true,
      },
    }),
    auth(),
  ]);

  if (!tournament) notFound();
  const isAdmin = session?.user?.role === "ADMIN";
  if (tournament.status !== "PUBLISHED" && !isAdmin) notFound();

  const maxPairs = tournament.tableCount * 2;
  const occupiedPairs = tournament.pairs.length;
  const badge = computeTournamentBadge({
    registrationOpen: tournament.registrationOpen,
    status: tournament.status,
    tableCount: tournament.tableCount,
    occupiedPairs,
  });

  // Unica fonte di verità per prezzo totale e dettaglio: il totale è
  // sempre e solo la somma delle voci che lo compongono, mai un valore
  // ricalcolato a parte che potrebbe disallinearsi da quanto mostrato.
  type FeeLine = { label: string; cents: number; countsTowardTotal: boolean; note?: string };
  const feeLines: FeeLine[] = [];
  if (tournament.feeTournamentCents != null) {
    feeLines.push({
      label: "Quota torneo",
      cents: tournament.feeTournamentCents,
      countsTowardTotal: true,
    });
  }
  if (tournament.buffetMode !== "NESSUNO" && tournament.feeBuffetCents != null) {
    feeLines.push({
      label: "Quota buffet",
      cents: tournament.feeBuffetCents,
      countsTowardTotal: tournament.buffetMode === "OBBLIGATORIO",
      note:
        tournament.buffetMode === "OBBLIGATORIO"
          ? "(compresa per tutti)"
          : "(facoltativa, scegli in iscrizione)",
    });
  }
  const totalCents = feeLines
    .filter((l) => l.countsTowardTotal)
    .reduce((sum, l) => sum + l.cents, 0);
  const hasOptionalBuffet = feeLines.some((l) => !l.countsTowardTotal);

  return (
    <div className="flex flex-col gap-6">
      {tournament.status !== "PUBLISHED" && (
        <Badge variant="secondary" className="self-start">
          Anteprima admin — torneo non ancora pubblicato
        </Badge>
      )}

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="w-full max-w-[220px] shrink-0">
          {tournament.posterMedia ? (
            <Lightbox
              src={tournament.posterMedia.url}
              alt={`Locandina ${tournament.title}`}
            >
              <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg border bg-muted">
                <FocalImage
                  media={tournament.posterMedia}
                  alt={`Locandina ${tournament.title}`}
                  sizes="220px"
                  priority
                />
              </div>
            </Lightbox>
          ) : (
            <div className="relative flex aspect-3/4 w-full items-center justify-center overflow-hidden rounded-lg border bg-muted p-4 text-center text-sm text-muted-foreground">
              {tournament.title}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={badgeClass[badge]}>
              {tournamentBadgeLabel[badge]}
            </Badge>
            <Badge variant="outline">{timeSlotLabel[tournament.timeSlot]}</Badge>
          </div>
          <h1 className="text-2xl font-semibold">{tournament.title}</h1>
          <p className="text-muted-foreground">
            {formatTournamentDateTime(tournament.dateTime)}
          </p>
          <p className="font-medium">
            {tournament.venue.name} · {venueLabel[tournament.venue.area]}
          </p>
          <p className="text-sm text-muted-foreground">{tournament.venue.address}</p>

          {feeLines.length > 0 && (
            <div className="mt-1 flex flex-col gap-1">
              <p className="text-xl font-semibold">
                {formatEuro(totalCents)}
                {hasOptionalBuffet && (
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    + buffet facoltativo
                  </span>
                )}
              </p>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                {feeLines.map((l) => (
                  <span key={l.label}>
                    {l.label}: {formatEuro(l.cents)}
                    {l.note && ` ${l.note}`}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-2 flex flex-wrap gap-2">
            {tournament.posterMedia && (
              <Button asChild size="sm" variant="outline">
                <a
                  href={tournament.posterMedia.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Scarica locandina
                </a>
              </Button>
            )}
            <Button asChild size="sm" variant="outline">
              <a
                href={googleCalendarUrl({
                  title: tournament.title,
                  dateTime: tournament.dateTime,
                  locationName: tournament.venue.name,
                  address: tournament.venue.address,
                  format: tournament.format,
                  infoText: tournament.infoText,
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Aggiungi al calendario
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a
                href={googleMapsSearchUrl(tournament.venue.address)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Indicazioni stradali
              </a>
            </Button>
          </div>

          <div className="mt-2 flex flex-col gap-2">
            <Button asChild disabled={badge !== "aperte"}>
              <Link
                href={
                  session?.user
                    ? `/tornei/${tournament.id}/iscrizione`
                    : `/login?callbackUrl=${encodeURIComponent(`/tornei/${tournament.id}/iscrizione`)}`
                }
                aria-disabled={badge !== "aperte"}
                className={badge !== "aperte" ? "pointer-events-none opacity-50" : ""}
              >
                {badge === "aperte" ? "Iscriviti al torneo" : "Iscrizioni non disponibili"}
              </Link>
            </Button>
            <FillBar current={occupiedPairs} max={maxPairs} label="Coppie iscritte" />
          </div>
        </div>
      </div>

      <section>
        <h2 className="mb-1 text-lg font-medium">Tipologia torneo</h2>
        <p className="whitespace-pre-wrap text-sm">{tournament.format}</p>
      </section>

      {tournament.schedule && (
        <section>
          <h2 className="mb-1 text-lg font-medium">Programma orario</h2>
          <p className="whitespace-pre-wrap text-sm">{tournament.schedule}</p>
        </section>
      )}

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
            src={googleMapsEmbedSrc(tournament.venue.address)}
            className="h-64 w-full"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
}
