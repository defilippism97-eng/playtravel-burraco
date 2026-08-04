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

  const phone = formData.get("phone");
  if (typeof phone !== "string" || phone.trim().length < 6) {
    return { error: "Inserisci un numero di cellulare valido." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { phone: phone.trim() },
  });

  const callbackUrl = formData.get("callbackUrl");
  redirect(typeof callbackUrl === "string" && callbackUrl ? callbackUrl : "/");
}
