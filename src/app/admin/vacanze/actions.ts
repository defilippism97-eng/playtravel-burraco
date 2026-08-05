"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { tripSchema, tripBookingSchema } from "@/lib/validation/trip";
import { createMediaFromUpload } from "@/lib/media";
import { getTripNotificationTargets } from "@/lib/notify-registrants";
import { sendEmail } from "@/lib/email";
import { EventUpdateEmail } from "@emails/event-update-email";

function parseTripForm(formData: FormData) {
  const parsed = tripSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    type: formData.get("type"),
    dateStart: formData.get("dateStart"),
    dateEnd: formData.get("dateEnd"),
    location: formData.get("location"),
    address: formData.get("address"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
    description: formData.get("description"),
    includes: formData.get("includes"),
    maxParticipants: formData.get("maxParticipants"),
    priceCents: formData.get("priceCents"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  return parsed.data;
}

export async function createTrip(formData: FormData) {
  await requireAdmin();
  const data = parseTripForm(formData);

  const trip = await prisma.trip.create({
    data: {
      title: data.title,
      subtitle: data.subtitle,
      type: data.type,
      dateStart: data.dateStart,
      dateEnd: data.dateEnd,
      location: data.location,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
      description: data.description,
      includes: data.includes,
      maxParticipants: data.maxParticipants,
      priceCents: data.priceCents,
    },
  });

  revalidatePath("/admin/vacanze");
  redirect(`/admin/vacanze/${trip.id}`);
}

export async function updateTrip(tripId: string, formData: FormData) {
  await requireAdmin();
  const data = parseTripForm(formData);

  await prisma.trip.update({
    where: { id: tripId },
    data: {
      title: data.title,
      subtitle: data.subtitle,
      type: data.type,
      dateStart: data.dateStart,
      dateEnd: data.dateEnd,
      location: data.location,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
      description: data.description,
      includes: data.includes,
      maxParticipants: data.maxParticipants,
      priceCents: data.priceCents,
    },
  });

  revalidatePath(`/admin/vacanze/${tripId}`);
  revalidatePath("/admin/vacanze");
  revalidatePath(`/vacanze/${tripId}`);
  revalidatePath("/vacanze");
}

export async function setShowVacanzeFilters(enabled: boolean) {
  await requireAdmin();
  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1, showVacanzeFilters: enabled },
    update: { showVacanzeFilters: enabled },
  });
  revalidatePath("/admin/vacanze");
  revalidatePath("/vacanze");
}

export async function setTripStatus(
  tripId: string,
  status: "DRAFT" | "PUBLISHED" | "CLOSED",
) {
  await requireAdmin();
  await prisma.trip.update({ where: { id: tripId }, data: { status } });
  revalidatePath(`/admin/vacanze/${tripId}`);
  revalidatePath("/admin/vacanze");
  revalidatePath("/");
  revalidatePath("/vacanze");
  revalidatePath(`/vacanze/${tripId}`);
}

export async function uploadTripPoster(tripId: string, formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const media = await createMediaFromUpload(file, `viaggi/${tripId}`);
  await prisma.trip.update({
    where: { id: tripId },
    data: { posterMediaId: media.id },
  });
  revalidatePath(`/admin/vacanze/${tripId}`);
  revalidatePath(`/vacanze/${tripId}`);
  revalidatePath("/vacanze");
  revalidatePath("/");
}

// --- Galleria foto viaggio ---

export async function addTripImages(tripId: string, formData: FormData) {
  await requireAdmin();
  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const last = await prisma.galleryItem.findFirst({
    where: { tripId },
    orderBy: { order: "desc" },
  });
  let order = (last?.order ?? -1) + 1;
  for (const file of files) {
    const media = await createMediaFromUpload(file, `viaggi/${tripId}/galleria`);
    await prisma.galleryItem.create({
      data: { mediaId: media.id, tripId, order: order++ },
    });
  }
  revalidatePath(`/admin/vacanze/${tripId}`);
  revalidatePath(`/vacanze/${tripId}`);
}

// Cancellazione morbida: sparisce dalla galleria ma resta nel cestino,
// recuperabile finché non viene eliminata definitivamente.
export async function removeTripImage(id: string) {
  await requireAdmin();
  const item = await prisma.galleryItem.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  if (item.tripId) {
    revalidatePath(`/admin/vacanze/${item.tripId}`);
    revalidatePath(`/vacanze/${item.tripId}`);
  }
}

export async function restoreTripImage(id: string) {
  await requireAdmin();
  const item = await prisma.galleryItem.update({
    where: { id },
    data: { deletedAt: null },
  });
  if (item.tripId) {
    revalidatePath(`/admin/vacanze/${item.tripId}`);
    revalidatePath(`/vacanze/${item.tripId}`);
  }
}

export async function permanentlyDeleteTripImage(id: string) {
  await requireAdmin();
  const item = await prisma.galleryItem.delete({ where: { id } });
  if (item.tripId) {
    revalidatePath(`/admin/vacanze/${item.tripId}`);
  }
}

export async function moveTripImage(id: string, direction: "up" | "down") {
  await requireAdmin();
  const item = await prisma.galleryItem.findUniqueOrThrow({ where: { id } });
  const neighbor = await prisma.galleryItem.findFirst({
    where: {
      tripId: item.tripId,
      deletedAt: null,
      order: direction === "up" ? { lt: item.order } : { gt: item.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;
  await prisma.$transaction([
    prisma.galleryItem.update({ where: { id: item.id }, data: { order: neighbor.order } }),
    prisma.galleryItem.update({ where: { id: neighbor.id }, data: { order: item.order } }),
  ]);
  if (item.tripId) {
    revalidatePath(`/admin/vacanze/${item.tripId}`);
    revalidatePath(`/vacanze/${item.tripId}`);
  }
}

// --- Prenotazioni ---

export async function setTripBookingStatus(
  bookingId: string,
  status: "PENDING" | "CONFIRMED" | "WAITLIST" | "CANCELLED",
) {
  await requireAdmin();
  const booking = await prisma.tripBooking.update({
    where: { id: bookingId },
    data: { status },
  });
  revalidatePath(`/admin/vacanze/${booking.tripId}/prenotazioni`);
}

const adminEditBookingSchema = tripBookingSchema.omit({ privacyAccepted: true });

// L'admin può modificare qualunque prenotazione (non solo la propria, a
// differenza dell'utente): utile per correggere camera/accompagnatori per
// conto di chi ha prenotato.
export async function adminUpdateTripBooking(bookingId: string, formData: FormData) {
  await requireAdmin();
  const parsed = adminEditBookingSchema.safeParse({
    roomType: formData.get("roomType"),
    guestNames: formData.get("guestNames"),
    specialRequests: formData.get("specialRequests"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  const booking = await prisma.tripBooking.update({
    where: { id: bookingId },
    data: {
      roomType: parsed.data.roomType,
      guestNames: parsed.data.guestNames,
      specialRequests: parsed.data.specialRequests,
    },
  });
  revalidatePath(`/admin/vacanze/${booking.tripId}/prenotazioni`);
}

// Notifica manuale dell'admin ai prenotati attuali (annullamento evento,
// cambio data/sede o altra informazione rilevante).
export async function notifyTripRegistrants(
  tripId: string,
  subject: string,
  message: string,
) {
  await requireAdmin();
  const trip = await prisma.trip.findUniqueOrThrow({
    where: { id: tripId },
    select: { title: true },
  });
  const { emails } = await getTripNotificationTargets(tripId);

  let sent = 0;
  for (const email of emails) {
    const ok = await sendEmail({
      to: email,
      subject,
      react: EventUpdateEmail({ eventTitle: trip.title, message }),
      type: "event-update",
      tripId,
    });
    if (ok) sent++;
  }
  return { sent };
}
