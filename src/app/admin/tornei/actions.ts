"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { tournamentSchema } from "@/lib/validation/tournament";
import { createMediaFromUpload } from "@/lib/media";
import type { Prisma } from "@/generated/prisma/client";

function parseTournamentForm(formData: FormData) {
  const parsed = tournamentSchema.safeParse({
    title: formData.get("title"),
    dateTime: formData.get("dateTime"),
    venue: formData.get("venue"),
    timeSlot: formData.get("timeSlot"),
    locationName: formData.get("locationName"),
    address: formData.get("address"),
    format: formData.get("format"),
    schedule: formData.get("schedule"),
    infoText: formData.get("infoText"),
    feeTournament: formData.get("feeTournament"),
    feeBuffet: formData.get("feeBuffet"),
    tableCount: formData.get("tableCount"),
    seatsPerTable: formData.get("seatsPerTable"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  return parsed.data;
}

async function syncTables(
  tx: Prisma.TransactionClient,
  tournamentId: string,
  tableCount: number,
) {
  const existing = await tx.tournamentTable.findMany({
    where: { tournamentId },
  });
  const existingNumbers = new Set(existing.map((t) => t.number));

  const toCreate = [];
  for (let n = 1; n <= tableCount; n++) {
    if (!existingNumbers.has(n)) {
      toCreate.push({ tournamentId, number: n });
    }
  }
  if (toCreate.length) {
    await tx.tournamentTable.createMany({ data: toCreate });
  }

  const toRemove = existing.filter((t) => t.number > tableCount);
  if (toRemove.length) {
    const occupied = await tx.pair.findMany({
      where: { tableId: { in: toRemove.map((t) => t.id) } },
      select: { tableId: true },
    });
    const blocked = new Set(occupied.map((p) => p.tableId));
    const removable = toRemove.filter((t) => !blocked.has(t.id));
    if (removable.length) {
      await tx.tournamentTable.deleteMany({
        where: { id: { in: removable.map((t) => t.id) } },
      });
    }
  }
}

export async function createTournament(formData: FormData) {
  await requireAdmin();
  const data = parseTournamentForm(formData);

  const tournament = await prisma.$transaction(async (tx) => {
    const created = await tx.tournament.create({
      data: {
        title: data.title,
        dateTime: data.dateTime,
        venue: data.venue,
        timeSlot: data.timeSlot,
        locationName: data.locationName,
        address: data.address,
        format: data.format,
        schedule: data.schedule,
        infoText: data.infoText,
        feeTournamentCents: data.feeTournament,
        feeBuffetCents: data.feeBuffet,
        tableCount: data.tableCount,
        seatsPerTable: data.seatsPerTable,
      },
    });
    await syncTables(tx, created.id, data.tableCount);
    return created;
  });

  revalidatePath("/admin/tornei");
  redirect(`/admin/tornei/${tournament.id}`);
}

export async function updateTournament(tournamentId: string, formData: FormData) {
  await requireAdmin();
  const data = parseTournamentForm(formData);

  await prisma.$transaction(async (tx) => {
    await tx.tournament.update({
      where: { id: tournamentId },
      data: {
        title: data.title,
        dateTime: data.dateTime,
        venue: data.venue,
        timeSlot: data.timeSlot,
        locationName: data.locationName,
        address: data.address,
        format: data.format,
        schedule: data.schedule,
        infoText: data.infoText,
        feeTournamentCents: data.feeTournament,
        feeBuffetCents: data.feeBuffet,
        tableCount: data.tableCount,
        seatsPerTable: data.seatsPerTable,
      },
    });
    await syncTables(tx, tournamentId, data.tableCount);
  });

  revalidatePath(`/admin/tornei/${tournamentId}`);
  revalidatePath("/admin/tornei");
  revalidatePath(`/tornei/${tournamentId}`);
}

export async function setTournamentStatus(
  tournamentId: string,
  status: "DRAFT" | "PUBLISHED" | "CLOSED",
) {
  await requireAdmin();
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { status },
  });
  revalidatePath(`/admin/tornei/${tournamentId}`);
  revalidatePath("/admin/tornei");
  revalidatePath("/");
  revalidatePath("/tornei");
  revalidatePath(`/tornei/${tournamentId}`);
}

export async function uploadPoster(tournamentId: string, formData: FormData) {
  await requireAdmin();
  const file = formData.get("poster");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }

  const media = await createMediaFromUpload(file, `locandine/${tournamentId}`);

  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { posterMediaId: media.id },
  });

  revalidatePath(`/admin/tornei/${tournamentId}`);
  revalidatePath(`/tornei/${tournamentId}`);
  revalidatePath("/tornei");
  revalidatePath("/");
}

export async function updatePosterFocalPoint(
  mediaId: string,
  focalX: number,
  focalY: number,
) {
  await requireAdmin();
  await prisma.media.update({
    where: { id: mediaId },
    data: { focalX, focalY },
  });
  revalidatePath("/tornei");
  revalidatePath("/");
  revalidatePath("/");
}
