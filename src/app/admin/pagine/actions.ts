"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { createMediaFromUpload } from "@/lib/media";
import type { Prisma } from "@/generated/prisma/client";
import type { PageSlug } from "@/generated/prisma/enums";
import {
  homeContentSchema,
  defaultHomeContent,
  chiSiamoContentSchema,
  defaultChiSiamoContent,
  contattiContentSchema,
  uniscitiContentSchema,
} from "@/lib/validation/page-content";

async function upsertPageContent(slug: PageSlug, data: Prisma.InputJsonValue) {
  return prisma.pageContent.upsert({
    where: { slug },
    update: { data },
    create: { slug, data },
  });
}

// --- Home ---

export async function saveHomeContent(formData: FormData) {
  await requireAdmin();
  const current = await prisma.pageContent.findUnique({ where: { slug: "HOME" } });
  const currentData = current
    ? homeContentSchema.safeParse(current.data).data
    : undefined;

  const parsed = homeContentSchema.safeParse({
    heroEyebrow: formData.get("heroEyebrow"),
    heroTitle: formData.get("heroTitle"),
    heroSubtitle: formData.get("heroSubtitle"),
    heroMediaId: currentData?.heroMediaId ?? defaultHomeContent.heroMediaId,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  await upsertPageContent("HOME", parsed.data);
  revalidatePath("/");
  revalidatePath("/admin/pagine/home");
}

export async function uploadHomeHeroMedia(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const media = await createMediaFromUpload(file, "pagine/home");

  const current = await prisma.pageContent.findUnique({ where: { slug: "HOME" } });
  const base = current
    ? (homeContentSchema.safeParse(current.data).data ?? defaultHomeContent)
    : defaultHomeContent;

  await upsertPageContent("HOME", { ...base, heroMediaId: media.id });
  revalidatePath("/");
  revalidatePath("/admin/pagine/home");
}

// --- Chi siamo ---

export async function saveChiSiamoContent(formData: FormData) {
  await requireAdmin();
  const current = await prisma.pageContent.findUnique({ where: { slug: "CHI_SIAMO" } });
  const currentData = current
    ? chiSiamoContentSchema.safeParse(current.data).data
    : undefined;

  const parsed = chiSiamoContentSchema.safeParse({
    missionTitle: formData.get("missionTitle"),
    missionBody: formData.get("missionBody"),
    missionMediaId:
      currentData?.missionMediaId ?? defaultChiSiamoContent.missionMediaId,
    storiaTitle: formData.get("storiaTitle"),
    storiaBody: formData.get("storiaBody"),
    presidenteName: formData.get("presidenteName"),
    presidenteRole: formData.get("presidenteRole"),
    presidenteEmail: formData.get("presidenteEmail"),
    presidentePhone: formData.get("presidentePhone"),
    presidenteDescription: formData.get("presidenteDescription"),
    presidenteMediaId:
      currentData?.presidenteMediaId ?? defaultChiSiamoContent.presidenteMediaId,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  await upsertPageContent("CHI_SIAMO", parsed.data);
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

async function updateChiSiamoField(patch: Record<string, unknown>) {
  const current = await prisma.pageContent.findUnique({ where: { slug: "CHI_SIAMO" } });
  const base = current
    ? (chiSiamoContentSchema.safeParse(current.data).data ?? defaultChiSiamoContent)
    : defaultChiSiamoContent;
  await upsertPageContent("CHI_SIAMO", { ...base, ...patch });
}

export async function uploadChiSiamoMissionMedia(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const media = await createMediaFromUpload(file, "pagine/chi-siamo/mission");
  await updateChiSiamoField({ missionMediaId: media.id });
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

export async function uploadChiSiamoPresidenteMedia(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const media = await createMediaFromUpload(file, "pagine/chi-siamo/presidente");
  await updateChiSiamoField({ presidenteMediaId: media.id });
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

async function ensureChiSiamoPageContent() {
  const existing = await prisma.pageContent.findUnique({ where: { slug: "CHI_SIAMO" } });
  if (existing) return existing;
  return prisma.pageContent.create({
    data: { slug: "CHI_SIAMO", data: defaultChiSiamoContent },
  });
}

export async function addStoriaImages(formData: FormData) {
  await requireAdmin();
  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    throw new Error("Nessuna immagine selezionata.");
  }
  const page = await ensureChiSiamoPageContent();
  const last = await prisma.galleryItem.findFirst({
    where: { pageContentId: page.id },
    orderBy: { order: "desc" },
  });
  let order = (last?.order ?? -1) + 1;
  for (const file of files) {
    const media = await createMediaFromUpload(file, "pagine/chi-siamo/storia");
    await prisma.galleryItem.create({
      data: { mediaId: media.id, pageContentId: page.id, order: order++ },
    });
  }
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

// Cancellazione morbida: sparisce dalla galleria ma resta nel cestino,
// recuperabile finché non viene eliminata definitivamente.
export async function removeStoriaImage(id: string) {
  await requireAdmin();
  await prisma.galleryItem.update({ where: { id }, data: { deletedAt: new Date() } });
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

export async function restoreStoriaImage(id: string) {
  await requireAdmin();
  await prisma.galleryItem.update({ where: { id }, data: { deletedAt: null } });
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

export async function permanentlyDeleteStoriaImage(id: string) {
  await requireAdmin();
  await prisma.galleryItem.delete({ where: { id } });
  revalidatePath("/admin/pagine/chi-siamo");
}

export async function moveStoriaImage(id: string, direction: "up" | "down") {
  await requireAdmin();
  const item = await prisma.galleryItem.findUniqueOrThrow({ where: { id } });
  const neighbor = await prisma.galleryItem.findFirst({
    where: {
      pageContentId: item.pageContentId,
      deletedAt: null,
      order: direction === "up" ? { lt: item.order } : { gt: item.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;
  await prisma.$transaction([
    prisma.galleryItem.update({ where: { id: item.id }, data: { order: neighbor.order } }),
    prisma.galleryItem.update({ where: { id: neighbor.id }, data: { order: item.order } }),
  ]);
  revalidatePath("/chi-siamo");
  revalidatePath("/admin/pagine/chi-siamo");
}

// --- Contatti ---

export async function saveContattiContent(formData: FormData) {
  await requireAdmin();
  const parsed = contattiContentSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    facebookUrl: formData.get("facebookUrl"),
    whatsappUrl: formData.get("whatsappUrl"),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  await upsertPageContent("CONTATTI", parsed.data);
  revalidatePath("/contatti");
  revalidatePath("/admin/pagine/contatti");
}

// --- Unisciti a noi ---

export async function saveUniscitiContent(formData: FormData) {
  await requireAdmin();
  const parsed = uniscitiContentSchema.safeParse({
    title: formData.get("title"),
    intro: formData.get("intro"),
    benefits: formData.get("benefits"),
    feeAnnual: formData.get("feeAnnual"),
    iban: formData.get("iban"),
    beneficiario: formData.get("beneficiario"),
    causaleNote: formData.get("causaleNote"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  await upsertPageContent("UNISCITI_A_NOI", parsed.data);
  revalidatePath("/unisciti-a-noi");
  revalidatePath("/admin/pagine/unisciti-a-noi");
}
