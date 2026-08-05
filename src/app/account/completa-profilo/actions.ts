"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function completeProfile(
  _prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const session = await auth();
  if (!session?.user) return { error: "Devi accedere." };

  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const phone = formData.get("phone");
  if (typeof firstName !== "string" || firstName.trim().length < 1) {
    return { error: "Inserisci il nome." };
  }
  if (typeof lastName !== "string" || lastName.trim().length < 1) {
    return { error: "Inserisci il cognome." };
  }
  if (typeof phone !== "string" || phone.trim().length < 6) {
    return { error: "Inserisci un numero di cellulare valido." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: `${firstName.trim()} ${lastName.trim()}`,
      phone: phone.trim(),
    },
  });

  const callbackUrl = formData.get("callbackUrl");
  redirect(typeof callbackUrl === "string" && callbackUrl ? callbackUrl : "/");
}
