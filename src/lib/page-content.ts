import type { ZodType } from "zod";
import { prisma } from "@/lib/prisma";
import type { PageSlug } from "@/generated/prisma/enums";

export async function getPageContent<T>(
  slug: PageSlug,
  schema: ZodType<T>,
  fallback: T,
): Promise<T> {
  const row = await prisma.pageContent.findUnique({ where: { slug } });
  if (!row) return fallback;
  const parsed = schema.safeParse(row.data);
  return parsed.success ? parsed.data : fallback;
}
