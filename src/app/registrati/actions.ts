"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { computeNewUserAccess } from "@/lib/user-access";
import { registerSchema } from "@/lib/validation/auth";

export type RegisterState = { error?: string } | undefined;

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
    privacyAccepted: formData.get("privacyAccepted"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dati non validi." };
  }

  const { firstName, lastName, phone, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return { error: "Esiste già un account con questa email." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const access = await computeNewUserAccess(normalizedEmail);

  await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      phone,
      passwordHash,
      privacyAcceptedAt: new Date(),
      ...access,
    },
  });

  try {
    await signIn("credentials", {
      email: normalizedEmail,
      password,
      redirectTo: access.approvalStatus === "APPROVED" ? "/" : "/in-attesa",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error:
          "Account creato ma non è stato possibile accedere automaticamente. Prova ad accedere dalla pagina di login.",
      };
    }
    throw error;
  }
}
