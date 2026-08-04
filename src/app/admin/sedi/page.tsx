import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { venueLabel } from "@/lib/tournament-venue";

export const metadata = { title: "Sedi" };

export default async function AdminSediPage() {
  const venues = await prisma.venue.findMany({
    where: { savedToDirectory: true },
    orderBy: { area: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sedi</h1>
        <Button asChild>
          <Link href="/admin/sedi/nuovo">Nuova sede</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tutte le sedi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {venues.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessuna sede creata. Le sedi si scelgono in fase di creazione
              torneo, invece di ridigitare nome e indirizzo ogni volta.
            </p>
          )}
          {venues.map((v) => (
            <Link
              key={v.id}
              href={`/admin/sedi/${v.id}`}
              className="flex items-center justify-between py-3 hover:bg-muted/50"
            >
              <div>
                <p className="font-medium">{v.name}</p>
                <p className="text-sm text-muted-foreground">{v.address}</p>
              </div>
              <div className="flex items-center gap-2">
                {v.archivedAt && <Badge variant="secondary">Archiviata</Badge>}
                <Badge variant="outline">{venueLabel[v.area]}</Badge>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
