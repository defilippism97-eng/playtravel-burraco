import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VenueForm } from "../venue-form";

export default async function AdminSedePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const venue = await prisma.venue.findUnique({ where: { id } });
  if (!venue) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>{venue.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <VenueForm
            venueId={venue.id}
            defaultValues={{ area: venue.area, name: venue.name, address: venue.address }}
            submitLabel="Salva modifiche"
          />
        </CardContent>
      </Card>
    </div>
  );
}
