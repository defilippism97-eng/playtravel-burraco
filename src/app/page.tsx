import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";

export default async function Home() {
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    prisma.tournament.findMany({
      where: { status: "PUBLISHED", dateTime: { gte: now } },
      orderBy: { dateTime: "asc" },
    }),
    prisma.tournament.findMany({
      where: { status: "PUBLISHED", dateTime: { lt: now } },
      orderBy: { dateTime: "desc" },
      take: 12,
    }),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Calendario tornei</h1>
        <p className="text-muted-foreground">
          Tutti i tornei di burraco organizzati dall&apos;associazione.
        </p>
      </div>

      <TournamentGrid
        title="Prossimi tornei"
        tournaments={upcoming}
        emptyLabel="Nessun torneo in programma al momento."
      />

      {past.length > 0 && (
        <TournamentGrid title="Tornei passati" tournaments={past} muted />
      )}
    </div>
  );
}

function TournamentGrid({
  title,
  tournaments,
  emptyLabel,
  muted,
}: {
  title: string;
  tournaments: {
    id: string;
    title: string;
    dateTime: Date;
    location: string;
    posterImageUrl: string | null;
  }[];
  emptyLabel?: string;
  muted?: boolean;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-medium">{title}</h2>
      {tournaments.length === 0 && emptyLabel && (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      )}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {tournaments.map((t) => (
          <Link
            key={t.id}
            href={`/tornei/${t.id}`}
            className={`flex flex-col gap-2 rounded-lg border p-2 transition-colors hover:bg-muted/50 ${muted ? "opacity-70" : ""}`}
          >
            <div className="relative aspect-3/4 w-full overflow-hidden rounded-md bg-muted">
              {t.posterImageUrl ? (
                <Image
                  src={t.posterImageUrl}
                  alt={`Locandina ${t.title}`}
                  fill
                  className="object-cover"
                  sizes="(min-width: 640px) 33vw, 50vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                  {t.title}
                </div>
              )}
            </div>
            <div>
              <p className="line-clamp-2 text-sm font-medium">{t.title}</p>
              <p className="text-xs text-muted-foreground">
                {formatTournamentDateTime(t.dateTime)}
              </p>
              <Badge variant="outline" className="mt-1 text-[10px]">
                {t.location}
              </Badge>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
