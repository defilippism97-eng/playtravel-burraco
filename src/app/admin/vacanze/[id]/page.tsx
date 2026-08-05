import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toLocalDateInput } from "@/lib/datetime";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MediaFieldEditor } from "@/components/media-field-editor";
import { GalleryManager } from "@/components/gallery-manager";
import { TripForm } from "../trip-form";
import {
  uploadTripPoster,
  addTripImages,
  removeTripImage,
  restoreTripImage,
  permanentlyDeleteTripImage,
  moveTripImage,
} from "../actions";
import { StatusActions } from "./status-actions";

export default async function AdminVacanzaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      posterMedia: true,
      gallery: { orderBy: { order: "asc" }, include: { media: true } },
    },
  });
  if (!trip) notFound();

  const activeGallery = trip.gallery.filter((g) => !g.deletedAt);
  const trashedGallery = trip.gallery.filter((g) => g.deletedAt);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{trip.title}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href={`/vacanze/${trip.id}`} target="_blank">
            Vedi pagina pubblica
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stato e prenotazioni</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <StatusActions tripId={trip.id} status={trip.status} />
          <Button asChild size="sm" variant="secondary" className="self-start">
            <Link href={`/admin/vacanze/${trip.id}/prenotazioni`}>
              Gestisci prenotazioni
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Locandina</CardTitle>
        </CardHeader>
        <CardContent>
          <MediaFieldEditor
            label="Locandina"
            media={trip.posterMedia}
            uploadAction={uploadTripPoster}
            ownerId={trip.id}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dettagli</CardTitle>
        </CardHeader>
        <CardContent>
          <TripForm
            defaultValues={{
              title: trip.title,
              subtitle: trip.subtitle ?? "",
              type: trip.type,
              dateStart: toLocalDateInput(trip.dateStart),
              dateEnd: toLocalDateInput(trip.dateEnd),
              location: trip.location,
              address: trip.address ?? "",
              lat: trip.lat,
              lng: trip.lng,
              description: trip.description ?? "",
              includes: trip.includes.join("\n"),
              maxParticipants: trip.maxParticipants?.toString() ?? "",
            }}
            tripId={trip.id}
            submitLabel="Salva modifiche"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Galleria fotografica</CardTitle>
        </CardHeader>
        <CardContent>
          <GalleryManager
            items={activeGallery.map((g) => ({ id: g.id, media: g.media }))}
            trashedItems={trashedGallery.map((g) => ({ id: g.id, media: g.media }))}
            addAction={addTripImages}
            ownerId={trip.id}
            removeAction={removeTripImage}
            restoreAction={restoreTripImage}
            permanentDeleteAction={permanentlyDeleteTripImage}
            moveAction={moveTripImage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
