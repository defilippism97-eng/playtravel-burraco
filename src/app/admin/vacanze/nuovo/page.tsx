import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TripForm } from "../trip-form";
import { createTrip } from "../actions";

export const metadata = { title: "Nuovo viaggio" };

export default function NuovoVacanzaPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Nuovo viaggio</CardTitle>
        </CardHeader>
        <CardContent>
          <TripForm action={createTrip} submitLabel="Crea viaggio" />
        </CardContent>
      </Card>
    </div>
  );
}
