import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getAppSettings } from "@/lib/user-access";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SettingsToggle } from "@/components/settings-toggle";
import { availabilityLabel } from "@/lib/tournament-availability";
import { setShowTorneiFilters } from "./actions";

export const metadata = { title: "Tornei" };

const statusLabel: Record<string, string> = {
  DRAFT: "Bozza",
  PUBLISHED: "Pubblicato",
  CLOSED: "Chiuso",
};

export default async function AdminTorneiPage() {
  const [tournaments, settings] = await Promise.all([
    prisma.tournament.findMany({
      orderBy: { dateTime: "desc" },
      include: { venue: true },
    }),
    getAppSettings(),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tornei</h1>
        <Button asChild>
          <Link href="/admin/tornei/nuovo">Nuovo torneo</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <SettingsToggle
            id="show-tornei-filters"
            initial={settings.showTorneiFilters}
            label="Mostra i filtri (sede, fascia oraria) nell'area pubblica tornei"
            action={setShowTorneiFilters}
            onLabel="Filtri visibili nell'area pubblica."
            offLabel="Filtri nascosti nell'area pubblica."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tutti i tornei</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {tournaments.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessun torneo creato.
            </p>
          )}
          {tournaments.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tornei/${t.id}`}
              className="flex items-center justify-between gap-4 py-3 hover:bg-muted/50"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-muted-foreground">
                  {new Intl.DateTimeFormat("it-IT", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(t.dateTime)}{" "}
                  · {t.venue.name}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge
                  variant={t.status === "PUBLISHED" ? "default" : "secondary"}
                >
                  {statusLabel[t.status]}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {availabilityLabel[t.availability]}
                </Badge>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
