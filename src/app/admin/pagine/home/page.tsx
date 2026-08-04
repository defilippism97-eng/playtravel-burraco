import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPageContent } from "@/lib/page-content";
import { homeContentSchema, defaultHomeContent } from "@/lib/validation/page-content";
import { MediaFieldEditor } from "@/components/media-field-editor";
import { HomeContentForm } from "./home-content-form";
import { uploadHomeHeroMedia } from "../actions";

export const metadata = { title: "Home" };

export default async function AdminHomePagina() {
  const content = await getPageContent("HOME", homeContentSchema, defaultHomeContent);
  const heroMedia = content.heroMediaId
    ? await prisma.media.findUnique({ where: { id: content.heroMediaId } })
    : null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Home</h1>

      <Card>
        <CardHeader>
          <CardTitle>Immagine di sfondo</CardTitle>
        </CardHeader>
        <CardContent>
          <MediaFieldEditor
            label="Sfondo hero"
            media={heroMedia}
            uploadAction={uploadHomeHeroMedia}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Testo</CardTitle>
        </CardHeader>
        <CardContent>
          <HomeContentForm content={content} />
        </CardContent>
      </Card>
    </div>
  );
}
