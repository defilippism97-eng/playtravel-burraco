"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { tournamentSchema } from "@/lib/validation/tournament";
import { venueSchema } from "@/lib/validation/venue";
import { createMediaFromUpload } from "@/lib/media";
import type { Prisma } from "@/generated/prisma/client";
import type { TournamentAvailability } from "@/generated/prisma/enums";

// In fase di creazione/modifica torneo l'admin sceglie una sede già in
// rubrica oppure ne inserisce una nuova al volo (con l'opzione di salvarla
// per riusarla in futuro): risolta qui, dentro la stessa transazione del
// torneo, così una sede creata "al volo" non resta orfana se il resto fallisce.
async function resolveVenueId(tx: Prisma.TransactionClient, formData: FormData) {
  const venueMode = formData.get("venueMode");
  if (venueMode === "new") {
    const parsed = venueSchema.safeParse({
      area: formData.get("venueArea"),
      name: formData.get("venueName"),
      address: formData.get("venueAddress"),
      lat: formData.get("venueLat"),
      lng: formData.get("venueLng"),
    });
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Dati sede non validi.");
    }
    const saveToDirectory = formData.get("saveToDirectory") === "on";
    const venue = await tx.venue.create({
      data: { ...parsed.data, savedToDirectory: saveToDirectory },
    });
    return venue.id;
  }

  const venueId = formData.get("venueId");
  if (typeof venueId !== "string" || venueId.trim().length === 0) {
    throw new Error("Indica la sede del torneo.");
  }
  return venueId;
}

function parseTournamentForm(formData: FormData) {
  const parsed = tournamentSchema.safeParse({
    title: formData.get("title"),
    dateTime: formData.get("dateTime"),
    timeSlot: formData.get("timeSlot"),
    format: formData.get("format"),
    schedule: formData.get("schedule"),
    infoText: formData.get("infoText"),
    feeTournament: formData.get("feeTournament"),
    feeBuffet: formData.get("feeBuffet"),
    buffetMode: formData.get("buffetMode"),
    tableCount: formData.get("tableCount"),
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
    const venueId = await resolveVenueId(tx, formData);
    const created = await tx.tournament.create({
      data: {
        title: data.title,
        dateTime: data.dateTime,
        venueId,
        timeSlot: data.timeSlot,
        format: data.format,
        schedule: data.schedule,
        infoText: data.infoText,
        feeTournamentCents: data.feeTournament,
        feeBuffetCents: data.feeBuffet,
        buffetMode: data.buffetMode,
        tableCount: data.tableCount,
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
    const venueId = await resolveVenueId(tx, formData);
    await tx.tournament.update({
      where: { id: tournamentId },
      data: {
        title: data.title,
        dateTime: data.dateTime,
        venueId,
        timeSlot: data.timeSlot,
        format: data.format,
        schedule: data.schedule,
        infoText: data.infoText,
        feeTournamentCents: data.feeTournament,
        feeBuffetCents: data.feeBuffet,
        buffetMode: data.buffetMode,
        tableCount: data.tableCount,
      },
    });
    await syncTables(tx, tournamentId, data.tableCount);
  });

  revalidatePath(`/admin/tornei/${tournamentId}`);
  revalidatePath("/admin/tornei");
  revalidatePath(`/tornei/${tournamentId}`);
}

export async function setShowTorneiFilters(enabled: boolean) {
  await requireAdmin();
  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1, showTorneiFilters: enabled },
    update: { showTorneiFilters: enabled },
  });
  revalidatePath("/admin/tornei");
  revalidatePath("/tornei");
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

// Le iscrizioni avvengono via WhatsApp, senza conteggio automatico dei
// posti: questo stato è impostato a mano dall'admin man mano che riceve
// adesioni, per comunicare la disponibilità ai visitatori del sito.
export async function setTournamentAvailability(
  tournamentId: string,
  availability: TournamentAvailability,
) {
  await requireAdmin();
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { availability },
  });
  revalidatePath(`/admin/tornei/${tournamentId}`);
  revalidatePath("/admin/tornei");
  revalidatePath("/tornei");
  revalidatePath(`/tornei/${tournamentId}`);
  revalidatePath("/");
}
