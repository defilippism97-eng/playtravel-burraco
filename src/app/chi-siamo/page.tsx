import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/page-content";
import {
  chiSiamoContentSchema,
  defaultChiSiamoContent,
} from "@/lib/validation/page-content";
import { FocalImage } from "@/components/focal-image";
import { Lightbox } from "@/components/lightbox";

export const metadata = {
  title: "Chi siamo",
};

export default async function ChiSiamoPage() {
  const content = await getPageContent(
    "CHI_SIAMO",
    chiSiamoContentSchema,
    defaultChiSiamoContent,
  );

  const [missionMedia, presidenteMedia, pageRow] = await Promise.all([
    content.missionMediaId
      ? prisma.media.findUnique({ where: { id: content.missionMediaId } })
      : null,
    content.presidenteMediaId
      ? prisma.media.findUnique({ where: { id: content.presidenteMediaId } })
      : null,
    prisma.pageContent.findUnique({
      where: { slug: "CHI_SIAMO" },
      include: {
        galleryItems: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          include: { media: true },
        },
      },
    }),
  ]);

  const storiaGallery = pageRow?.galleryItems ?? [];
  const hasPresidente = content.presidenteName.trim().length > 0;

  return (
    <div className="flex flex-col">
      <section className="relative flex min-h-[50vh] items-end overflow-hidden bg-brand-navy-deep">
        {missionMedia && (
          <>
            <FocalImage media={missionMedia} alt={content.missionTitle} priority sizes="100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy-deep/60 to-brand-navy-deep/20" />
          </>
        )}
        <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-14">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-brand-cream sm:text-4xl">
            {content.missionTitle}
          </h1>
          <p className="max-w-xl text-brand-cream/85">{content.missionBody}</p>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-12">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          {content.storiaTitle}
        </h2>
        {content.storiaBody && (
          <p className="whitespace-pre-wrap text-muted-foreground">
            {content.storiaBody}
          </p>
        )}
        {storiaGallery.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {storiaGallery.map((item) => (
              <Lightbox key={item.id} src={item.media.url} alt={content.storiaTitle}>
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <FocalImage media={item.media} alt="" sizes="(min-width: 640px) 33vw, 50vw" />
                </div>
              </Lightbox>
            ))}
          </div>
        )}
      </section>

      {hasPresidente && (
        <section className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
            Il presidente
          </h2>
          <div className="group relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl bg-muted">
            {presidenteMedia ? (
              <FocalImage
                media={presidenteMedia}
                alt={content.presidenteName}
                sizes="320px"
                className="transition-opacity duration-300 group-hover:opacity-30"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {content.presidenteName}
              </div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-4 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <p className="font-medium">{content.presidenteName}</p>
              <p className="text-sm text-muted-foreground">{content.presidenteRole}</p>
              {content.presidenteEmail && (
                <a href={`mailto:${content.presidenteEmail}`} className="text-sm text-brand-red hover:underline">
                  {content.presidenteEmail}
                </a>
              )}
              {content.presidentePhone && (
                <a href={`tel:${content.presidentePhone}`} className="text-sm text-brand-red hover:underline">
                  {content.presidentePhone}
                </a>
              )}
            </div>
          </div>
          <p className="text-sm font-medium sm:hidden">
            {content.presidenteName} — {content.presidenteRole}
            {content.presidenteEmail && ` · ${content.presidenteEmail}`}
          </p>
          {content.presidenteDescription && (
            <p className="whitespace-pre-wrap text-muted-foreground">
              {content.presidenteDescription}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
