"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApprovedUser } from "@/lib/require-approved-user";
import {
  registerPair,
  registerSingle,
  cancelRegistration,
  updateRegistration,
  proposePairing,
  acceptProposal,
  declineProposal,
  TournamentFullError,
  AlreadyRegisteredError,
  PairNotOpenError,
  NotOwnerError,
} from "@/lib/booking";
import { playerSchema } from "@/lib/validation/player";
import { sendEmail, NOTIFICATION_RECIPIENTS } from "@/lib/email";
import { NewTournamentRegistrationEmail } from "@emails/new-tournament-registration-email";
import { RegistrationChangedEmail } from "@emails/registration-changed-email";
import { levelLabel } from "@/lib/level";
import { z } from "zod";

export type IscrizioneFormState = { error?: string } | undefined;

const levelEnum = z.enum(["BASE", "MEDIO", "AVANZATO"]);

async function resolvePlayerFromForm(
  formData: FormData,
  prefix: string,
  userId: string,
  declaredLevel: z.infer<typeof levelEnum>,
): Promise<
  { playerId: string; firstName: string; lastName: string } | { error: string }
> {
  const choice = formData.get(`${prefix}_playerId`);

  if (choice === "NEW") {
    const parsed = playerSchema.safeParse({
      firstName: formData.get(`${prefix}_firstName`),
      lastName: formData.get(`${prefix}_lastName`),
      phone: formData.get(`${prefix}_phone`),
      level: declaredLevel,
      consentDeclared: formData.get(`${prefix}_consentDeclared`),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Dati non validi." };
    }
    const player = await prisma.player.create({
      data: {
        createdByUserId: userId,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        phone: parsed.data.phone,
        level: parsed.data.level,
        consentDeclaredAt: new Date(),
      },
    });
    return { playerId: player.id, firstName: player.firstName, lastName: player.lastName };
  }

  if (typeof choice === "string" && choice.length > 0) {
    const player = await prisma.player.findUnique({ where: { id: choice } });
    if (!player || player.createdByUserId !== userId) {
      return { error: "Persona non valida." };
    }
    return { playerId: player.id, firstName: player.firstName, lastName: player.lastName };
  }

  return { error: "Seleziona chi si iscrive." };
}

function readPlayerInput(formData: FormData, prefix: string) {
  const declaredLevel = levelEnum.safeParse(formData.get(`${prefix}_declaredLevel`));
  const allowReassignment = formData.get(`${prefix}_allowReassignment`) === "on";
  const buffetOptIn = formData.get(`${prefix}_buffetOptIn`) === "on";
  return { declaredLevel, allowReassignment, buffetOptIn };
}

export async function registerPairAction(
  tournamentId: string,
  _prevState: IscrizioneFormState,
  formData: FormData,
): Promise<IscrizioneFormState> {
  const user = await requireApprovedUser();
  const fantasyName = formData.get("fantasyName");
  const isSingle = formData.get("seekingPartner") === "on";

  const p1 = readPlayerInput(formData, "player1");
  if (!p1.declaredLevel.success) return { error: "Seleziona un livello di gioco." };
  const resolved1 = await resolvePlayerFromForm(formData, "player1", user.id, p1.declaredLevel.data);
  if ("error" in resolved1) return resolved1;

  let playerNames: string[];

  try {
    if (isSingle) {
      await registerSingle({
        tournamentId,
        registeredByUserId: user.id,
        fantasyName: typeof fantasyName === "string" && fantasyName ? fantasyName : undefined,
        player: {
          playerId: resolved1.playerId,
          declaredLevel: p1.declaredLevel.data,
          allowReassignment: p1.allowReassignment,
          buffetOptIn: p1.buffetOptIn,
        },
      });
      playerNames = [`${resolved1.firstName} ${resolved1.lastName}`];
    } else {
      const p2 = readPlayerInput(formData, "player2");
      if (!p2.declaredLevel.success) return { error: "Seleziona il livello del compagno." };
      const resolved2 = await resolvePlayerFromForm(formData, "player2", user.id, p2.declaredLevel.data);
      if ("error" in resolved2) return resolved2;

      await registerPair({
        tournamentId,
        registeredByUserId: user.id,
        fantasyName: typeof fantasyName === "string" && fantasyName ? fantasyName : undefined,
        first: {
          playerId: resolved1.playerId,
          declaredLevel: p1.declaredLevel.data,
          allowReassignment: p1.allowReassignment,
          buffetOptIn: p1.buffetOptIn,
        },
        second: {
          playerId: resolved2.playerId,
          declaredLevel: p2.declaredLevel.data,
          allowReassignment: p2.allowReassignment,
          buffetOptIn: p2.buffetOptIn,
        },
      });
      playerNames = [
        `${resolved1.firstName} ${resolved1.lastName}`,
        `${resolved2.firstName} ${resolved2.lastName}`,
      ];
    }
  } catch (error) {
    if (
      error instanceof TournamentFullError ||
      error instanceof AlreadyRegisteredError
    ) {
      return { error: error.message };
    }
    throw error;
  }

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: { title: true },
  });
  if (tournament) {
    await sendEmail({
      to: NOTIFICATION_RECIPIENTS,
      subject: `Nuova iscrizione: ${tournament.title}`,
      react: NewTournamentRegistrationEmail({
        tournamentTitle: tournament.title,
        playerNames,
        registeredByName: user.name ?? user.email ?? "un utente",
        registeredByEmail: user.email ?? "",
      }),
      type: "new-registration",
      tournamentId,
      userId: user.id,
    });
  }

  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
  revalidatePath(`/tornei/${tournamentId}`);
}

export async function cancelRegistrationAction(tournamentId: string, registrationId: string) {
  const user = await requireApprovedUser();
  let cancelled;
  try {
    cancelled = await cancelRegistration(registrationId, user.id);
  } catch (error) {
    if (error instanceof NotOwnerError) throw new Error(error.message);
    throw error;
  }

  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Cancellazione iscrizione: ${cancelled.tournament.title}`,
    react: RegistrationChangedEmail({
      eventTitle: cancelled.tournament.title,
      eventTypeLabel: "torneo",
      actionLabel: "Cancellazione iscrizione",
      detail: `${cancelled.player.firstName} ${cancelled.player.lastName} è stato/a rimosso/a dal torneo.`,
      changedByName: user.name ?? user.email ?? "un utente",
      changedByEmail: user.email ?? "",
    }),
    type: "registration-cancelled",
    tournamentId,
    userId: user.id,
  });

  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
  revalidatePath(`/tornei/${tournamentId}`);
}

const editRegistrationSchema = z.object({
  declaredLevel: levelEnum,
  allowReassignment: z.string().optional(),
  buffetOptIn: z.string().optional(),
});

export async function updateRegistrationAction(
  tournamentId: string,
  registrationId: string,
  formData: FormData,
) {
  const user = await requireApprovedUser();
  const parsed = editRegistrationSchema.safeParse({
    declaredLevel: formData.get("declaredLevel"),
    allowReassignment: formData.get("allowReassignment"),
    buffetOptIn: formData.get("buffetOptIn"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }

  try {
    await updateRegistration(registrationId, user.id, {
      declaredLevel: parsed.data.declaredLevel,
      allowReassignment: parsed.data.allowReassignment === "on",
      buffetOptIn: parsed.data.buffetOptIn === "on",
    });
  } catch (error) {
    if (error instanceof NotOwnerError) throw new Error(error.message);
    throw error;
  }

  const registration = await prisma.registration.findUniqueOrThrow({
    where: { id: registrationId },
    include: { player: true, tournament: { select: { title: true } } },
  });
  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Modifica iscrizione: ${registration.tournament.title}`,
    react: RegistrationChangedEmail({
      eventTitle: registration.tournament.title,
      eventTypeLabel: "torneo",
      actionLabel: "Modifica iscrizione",
      detail: `${registration.player.firstName} ${registration.player.lastName}: livello ${levelLabel[parsed.data.declaredLevel]}, ${parsed.data.allowReassignment === "on" ? "disponibile" : "non disponibile"} a cambiare tavolo${parsed.data.buffetOptIn === "on" ? ", buffet incluso" : ""}.`,
      changedByName: user.name ?? user.email ?? "un utente",
      changedByEmail: user.email ?? "",
    }),
    type: "registration-updated",
    tournamentId,
    userId: user.id,
  });

  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
}

export async function proposePairingAction(
  tournamentId: string,
  fromPairId: string,
  toPairId: string,
) {
  const user = await requireApprovedUser();
  try {
    await proposePairing({ fromPairId, toPairId, requesterId: user.id });
  } catch (error) {
    if (error instanceof PairNotOpenError || error instanceof NotOwnerError) {
      throw new Error(error.message);
    }
    throw error;
  }
  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
}

export async function acceptProposalAction(tournamentId: string, proposalId: string) {
  const user = await requireApprovedUser();
  try {
    await acceptProposal(proposalId, user.id);
  } catch (error) {
    if (error instanceof PairNotOpenError || error instanceof NotOwnerError) {
      throw new Error(error.message);
    }
    throw error;
  }
  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
  revalidatePath(`/tornei/${tournamentId}`);
}

export async function declineProposalAction(tournamentId: string, proposalId: string) {
  const user = await requireApprovedUser();
  try {
    await declineProposal(proposalId, user.id);
  } catch (error) {
    if (error instanceof NotOwnerError) throw new Error(error.message);
    throw error;
  }
  revalidatePath(`/tornei/${tournamentId}/iscrizione`);
}
