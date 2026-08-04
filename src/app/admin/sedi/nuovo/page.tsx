import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VenueForm } from "../venue-form";

export const metadata = { title: "Nuova sede" };

export default function NuovaSedePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Nuova sede</CardTitle>
        </CardHeader>
        <CardContent>
          <VenueForm submitLabel="Crea sede" />
        </CardContent>
      </Card>
    </div>
  );
}
