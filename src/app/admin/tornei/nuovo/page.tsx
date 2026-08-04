import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { TournamentForm } from "../tournament-form";

export const metadata = { title: "Nuovo torneo" };

export default async function NuovoTorneoPage() {
  const venues = await prisma.venue.findMany({
    where: { savedToDirectory: true, archivedAt: null },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Nuovo torneo</CardTitle>
        </CardHeader>
        <CardContent>
          <TournamentForm submitLabel="Crea torneo" venues={venues} />
        </CardContent>
      </Card>
    </div>
  );
}
