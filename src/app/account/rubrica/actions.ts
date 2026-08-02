"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApprovedUser } from "@/lib/require-approved-user";
import { playerSchema } from "@/lib/validation/player";

export type PlayerFormState = { error?: string } | undefined;

export async function createPlayer(
  _prevState: PlayerFormState,
  formData: FormData,
): Promise<PlayerFormState> {
  const user = await requireApprovedUser();

  const parsed = playerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    level: formData.get("level"),
    consentDeclared: formData.get("consentDeclared"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dati non validi." };
  }

  await prisma.player.create({
    data: {
      createdByUserId: user.id,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      phone: parsed.data.phone,
      level: parsed.data.level,
      consentDeclaredAt: new Date(),
    },
  });

  revalidatePath("/account/rubrica");
}
