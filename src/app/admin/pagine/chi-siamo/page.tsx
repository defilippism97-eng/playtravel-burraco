import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPageContent } from "@/lib/page-content";
import {
  chiSiamoContentSchema,
  defaultChiSiamoContent,
} from "@/lib/validation/page-content";
import { MediaFieldEditor } from "@/components/media-field-editor";
import { GalleryManager } from "@/components/gallery-manager";
import { ChiSiamoContentForm } from "./chi-siamo-content-form";
import {
  uploadChiSiamoMissionMedia,
  uploadChiSiamoPresidenteMedia,
  addStoriaImages,
  removeStoriaImage,
  restoreStoriaImage,
  permanentlyDeleteStoriaImage,
  moveStoriaImage,
} from "../actions";

export const metadata = { title: "Chi siamo & Mission" };

export default async function AdminChiSiamoPagina() {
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
        galleryItems: { orderBy: { order: "asc" }, include: { media: true } },
      },
    }),
  ]);

  const allItems = pageRow?.galleryItems ?? [];
  const storiaItems = allItems
    .filter((g) => !g.deletedAt)
    .map((g) => ({ id: g.id, media: g.media }));
  const trashedItems = allItems
    .filter((g) => g.deletedAt)
    .map((g) => ({ id: g.id, media: g.media }));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Chi siamo & Mission</h1>

      <Card>
        <CardHeader>
          <CardTitle>Immagine mission</CardTitle>
        </CardHeader>
        <CardContent>
          <MediaFieldEditor
            label="Immagine d'impatto"
            media={missionMedia}
            uploadAction={uploadChiSiamoMissionMedia}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Foto del presidente</CardTitle>
        </CardHeader>
        <CardContent>
          <MediaFieldEditor
            label="Foto"
            media={presidenteMedia}
            uploadAction={uploadChiSiamoPresidenteMedia}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Testi</CardTitle>
        </CardHeader>
        <CardContent>
          <ChiSiamoContentForm content={content} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Galleria storia</CardTitle>
        </CardHeader>
        <CardContent>
          <GalleryManager
            items={storiaItems}
            trashedItems={trashedItems}
            addAction={addStoriaImages}
            removeAction={removeStoriaImage}
            restoreAction={restoreStoriaImage}
            permanentDeleteAction={permanentlyDeleteStoriaImage}
            moveAction={moveStoriaImage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
