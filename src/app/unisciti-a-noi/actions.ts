"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { membershipApplicationSchema } from "@/lib/validation/membership";

export async function submitMembershipApplication(formData: FormData) {
  const session = await auth();

  const parsed = membershipApplicationSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    birthPlace: formData.get("birthPlace"),
    birthDate: formData.get("birthDate"),
    residenceCity: formData.get("residenceCity"),
    residenceAddress: formData.get("residenceAddress"),
    postalCode: formData.get("postalCode"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    fiscalCode: formData.get("fiscalCode"),
    statuteAccepted: formData.get("statuteAccepted"),
    privacyAccepted: formData.get("privacyAccepted"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  const data = parsed.data;
  const now = new Date();

  await prisma.membershipApplication.create({
    data: {
      userId: session?.user?.id,
      firstName: data.firstName,
      lastName: data.lastName,
      birthPlace: data.birthPlace,
      birthDate: data.birthDate,
      residenceCity: data.residenceCity,
      residenceAddress: data.residenceAddress,
      postalCode: data.postalCode,
      phone: data.phone,
      email: data.email,
      fiscalCode: data.fiscalCode,
      statuteAcceptedAt: now,
      privacyAcceptedAt: now,
    },
  });
}
