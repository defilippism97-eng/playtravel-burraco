import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VenueForm } from "../venue-form";
import { ArchiveVenueButton } from "./archive-venue-button";

export default async function AdminSedePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const venue = await prisma.venue.findUnique({ where: { id } });
  if (!venue) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>{venue.name}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ArchiveVenueButton venueId={venue.id} archived={!!venue.archivedAt} />
          <VenueForm
            venueId={venue.id}
            defaultValues={{
              area: venue.area,
              name: venue.name,
              address: venue.address,
              lat: venue.lat,
              lng: venue.lng,
            }}
            submitLabel="Salva modifiche"
          />
        </CardContent>
      </Card>
    </div>
  );
}
