"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { venueSchema } from "@/lib/validation/venue";

function parseVenueForm(formData: FormData) {
  const parsed = venueSchema.safeParse({
    area: formData.get("area"),
    name: formData.get("name"),
    address: formData.get("address"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  return parsed.data;
}

export async function createVenue(formData: FormData) {
  await requireAdmin();
  const data = parseVenueForm(formData);
  const venue = await prisma.venue.create({ data });
  revalidatePath("/admin/sedi");
  redirect(`/admin/sedi/${venue.id}`);
}

export async function updateVenue(venueId: string, formData: FormData) {
  await requireAdmin();
  const data = parseVenueForm(formData);
  await prisma.venue.update({ where: { id: venueId }, data });
  revalidatePath("/admin/sedi");
  revalidatePath(`/admin/sedi/${venueId}`);
}

// Le sedi non si eliminano mai (restano valide per i tornei già collegati):
// si archiviano, sparendo dal picker per i nuovi tornei, e si possono
// riattivare in qualunque momento.
export async function setVenueArchived(venueId: string, archived: boolean) {
  await requireAdmin();
  await prisma.venue.update({
    where: { id: venueId },
    data: { archivedAt: archived ? new Date() : null },
  });
  revalidatePath("/admin/sedi");
  revalidatePath(`/admin/sedi/${venueId}`);
}
