import { Resend } from "resend";
import type { ReactElement } from "react";
import { prisma } from "@/lib/prisma";

const FROM = process.env.EMAIL_FROM ?? "Playtravel Burraco <onboarding@resend.dev>";

function getClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

type SendArgs = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  type: string;
  userId?: string;
  tournamentId?: string;
  tripId?: string;
};

export async function sendEmail({
  to,
  subject,
  react,
  type,
  userId,
  tournamentId,
  tripId,
}: SendArgs) {
  const client = getClient();
  let success = false;

  if (!client) {
    console.warn(
      `[email] RESEND_API_KEY non configurata: invio "${type}" a ${to} saltato (dev).`,
    );
  } else {
    try {
      await client.emails.send({ from: FROM, to, subject, react });
      success = true;
    } catch (error) {
      console.error(`[email] invio "${type}" a ${to} fallito`, error);
    }
  }

  await prisma.emailLog.create({
    data: { type, userId, tournamentId, tripId, success },
  });

  return success;
}

// Destinatari fissi delle notifiche interne (nuove iscrizioni/prenotazioni)
// — indirizzi di notifica, non necessariamente le utenze admin del sito.
export const NOTIFICATION_RECIPIENTS = [
  "roberdefil@gmail.com",
  "defilippis.r62@gmail.com",
];
