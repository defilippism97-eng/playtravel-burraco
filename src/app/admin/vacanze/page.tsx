import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateRange } from "@/lib/datetime";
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
import { setShowVacanzeFilters } from "./actions";

export const metadata = { title: "Vacanze e viaggi" };

const statusLabel: Record<string, string> = {
  DRAFT: "Bozza",
  PUBLISHED: "Pubblicato",
  CLOSED: "Chiuso",
};

export default async function AdminVacanzePage() {
  const [trips, settings] = await Promise.all([
    prisma.trip.findMany({ orderBy: { dateStart: "desc" } }),
    getAppSettings(),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vacanze e viaggi</h1>
        <Button asChild>
          <Link href="/admin/vacanze/nuovo">Nuovo viaggio</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <SettingsToggle
            id="show-vacanze-filters"
            initial={settings.showVacanzeFilters}
            label="Mostra il filtro tipologia nel catalogo pubblico vacanze"
            action={setShowVacanzeFilters}
            onLabel="Filtro visibile nel catalogo pubblico."
            offLabel="Filtro nascosto nel catalogo pubblico."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tutti i viaggi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {trips.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessun viaggio creato.
            </p>
          )}
          {trips.map((t) => (
            <Link
              key={t.id}
              href={`/admin/vacanze/${t.id}`}
              className="flex items-center justify-between py-3 hover:bg-muted/50"
            >
              <div>
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateRange(t.dateStart, t.dateEnd)} · {t.location}
                </p>
              </div>
              <Badge variant={t.status === "PUBLISHED" ? "default" : "secondary"}>
                {statusLabel[t.status]}
              </Badge>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
