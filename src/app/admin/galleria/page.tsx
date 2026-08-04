import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PhotoGalleryManager } from "./photo-gallery-manager";

export const metadata = { title: "Galleria fotografica" };

export default async function AdminGalleriaPage() {
  const posts = await prisma.galleryPost.findMany({
    orderBy: { order: "asc" },
    include: { media: true },
  });

  const tornei = posts.filter((p) => p.category === "TORNEI");
  const vacanze = posts.filter((p) => p.category === "VACANZE");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Galleria fotografica</h1>
        <p className="text-sm text-muted-foreground">
          Foto e video liberi, non collegati a un evento specifico.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tornei</CardTitle>
        </CardHeader>
        <CardContent>
          <PhotoGalleryManager
            category="TORNEI"
            items={tornei.filter((p) => !p.deletedAt)}
            trashedItems={tornei.filter((p) => p.deletedAt)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vacanze</CardTitle>
        </CardHeader>
        <CardContent>
          <PhotoGalleryManager
            category="VACANZE"
            items={vacanze.filter((p) => !p.deletedAt)}
            trashedItems={vacanze.filter((p) => p.deletedAt)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
