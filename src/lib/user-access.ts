import { prisma } from "@/lib/prisma";
import { Role, ApprovalStatus } from "@/generated/prisma/enums";

export const ADMIN_EMAILS = [
  "defilippis.m97@gmail.com",
  "roberdefil@gmail.com",
];

export function isAdminEmail(email: string) {
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function getAppSettings() {
  return prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {},
  });
}

export async function computeNewUserAccess(email: string) {
  if (isAdminEmail(email)) {
    return { role: Role.ADMIN, approvalStatus: ApprovalStatus.APPROVED };
  }
  const settings = await getAppSettings();
  return {
    role: Role.USER,
    approvalStatus: settings.autoApproveSignups
      ? ApprovalStatus.APPROVED
      : ApprovalStatus.PENDING,
  };
}
