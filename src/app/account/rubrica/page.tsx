import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddPlayerForm } from "./add-player-form";

const levelLabel: Record<string, string> = {
  AMATORE: "Amatore",
  INTERMEDIO: "Intermedio",
  PROFESSIONISTA: "Professionista",
};

export const metadata = { title: "La mia rubrica" };

export default async function RubricaPage() {
  const session = await auth();
  const players = await prisma.player.findMany({
    where: { createdByUserId: session!.user.id },
    orderBy: { lastName: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">La mia rubrica</h1>
        <p className="text-muted-foreground">
          Le persone che anagrafi qui possono essere iscritte ai tornei da
          te, senza doverle reinserire ogni volta.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aggiungi una persona</CardTitle>
          <CardDescription>
            Puoi aggiungere anche te stesso, se non l&apos;hai ancora fatto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddPlayerForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Persone anagrafate ({players.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {players.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessuna persona anagrafata finora.
            </p>
          )}
          {players.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">
                  {p.firstName} {p.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{p.phone}</p>
              </div>
              <Badge variant="outline">{levelLabel[p.level]}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
