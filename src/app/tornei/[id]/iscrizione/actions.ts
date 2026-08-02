"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApprovedUser } from "@/lib/require-approved-user";
import { claimSeat, SeatTakenError, AlreadyRegisteredError } from "@/lib/booking";
import { playerSchema } from "@/lib/validation/player";
import { z } from "zod";

export type SeatFormState = { error?: string } | undefined;

const levelEnum = z.enum(["AMATORE", "INTERMEDIO", "PROFESSIONISTA"]);

export async function registerForSeat(
  tournamentId: string,
  tableId: string,
  slot: number,
  _prevState: SeatFormState,
  formData: FormData,
): Promise<SeatFormState> {
  const user = await requireApprovedUser();

  const declaredLevelParsed = levelEnum.safeParse(formData.get("declaredLevel"));
  if (!declaredLevelParsed.success) {
    return { error: "Seleziona un livello di gioco." };
  }
  const allowReassignment = formData.get("allowReassignment") === "on";
  const playerChoice = formData.get("playerId");

  let playerId: string;

  if (playerChoice === "NEW") {
    const parsed = playerSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      phone: formData.get("phone"),
      level: declaredLevelParsed.data,
      consentDeclared: formData.get("consentDeclared"),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Dati non validi." };
    }
    const player = await prisma.player.create({
      data: {
        createdByUserId: user.id,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        phone: parsed.data.phone,
        level: parsed.data.level,
        consentDeclaredAt: new Date(),
      },
    });
    playerId = player.id;
  } else if (typeof playerChoice === "string" && playerChoice.length > 0) {
    const player = await prisma.player.findUnique({
      where: { id: playerChoice },
    });
    if (!player || player.createdByUserId !== user.id) {
      return { error: "Persona non valida." };
    }
    playerId = player.id;
  } else {
    return { error: "Seleziona chi si iscrive." };
  }

  try {
    await claimSeat({
      tournamentId,
      tableId,
      slot,
      playerId,
      registeredByUserId: user.id,
      declaredLevel: declaredLevelParsed.data,
      allowReassignment,
    });
  } catch (error) {
    if (error instanceof SeatTakenError || error instanceof AlreadyRegisteredError) {
      return { error: error.message };
    }
    throw error;
  }

  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
  revalidatePath(`/tornei/${tournamentId}`);
}
