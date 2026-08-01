import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TournamentForm } from "../tournament-form";
import { createTournament } from "../actions";

export const metadata = { title: "Nuovo torneo" };

export default function NuovoTorneoPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Nuovo torneo</CardTitle>
        </CardHeader>
        <CardContent>
          <TournamentForm action={createTournament} submitLabel="Crea torneo" />
        </CardContent>
      </Card>
    </div>
  );
}
