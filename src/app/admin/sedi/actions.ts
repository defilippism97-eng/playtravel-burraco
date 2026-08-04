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
