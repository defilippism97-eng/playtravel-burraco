import { prisma } from "@/lib/prisma";
import { FocalImage } from "@/components/focal-image";
import { Lightbox } from "@/components/lightbox";

export const metadata = {
  title: "Galleria",
};

export default async function GalleriaPage() {
  const posts = await prisma.galleryPost.findMany({
    where: { deletedAt: null },
    orderBy: { order: "asc" },
    include: { media: true },
  });

  const tornei = posts.filter((p) => p.category === "TORNEI");
  const vacanze = posts.filter((p) => p.category === "VACANZE");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 py-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
          Galleria
        </h1>
        <p className="text-muted-foreground">
          Momenti dai nostri tornei e dalle nostre vacanze.
        </p>
      </div>

      <GalleryCategorySection title="Tornei di burraco" posts={tornei} />
      <GalleryCategorySection title="Vacanze e viaggi" posts={vacanze} />
    </div>
  );
}

function GalleryCategorySection({
  title,
  posts,
}: {
  title: string;
  posts: {
    id: string;
    caption: string | null;
    media: { url: string; kind: string; focalX: number; focalY: number };
  }[];
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">{title}</h2>
      {posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Presto nuovi contenuti in questa sezione.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {posts.map((post) =>
            post.media.kind === "VIDEO" ? (
              <div
                key={post.id}
                className="flex flex-col gap-1 overflow-hidden rounded-lg border bg-muted"
              >
                <video
                  src={post.media.url}
                  controls
                  preload="metadata"
                  className="aspect-square w-full object-cover"
                />
                {post.caption && (
                  <p className="px-2 pb-2 text-xs text-muted-foreground">{post.caption}</p>
                )}
              </div>
            ) : (
              <div key={post.id} className="flex flex-col gap-1">
                <Lightbox src={post.media.url} alt={post.caption ?? title}>
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
                    <FocalImage media={post.media} alt={post.caption ?? ""} sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw" />
                  </div>
                </Lightbox>
                {post.caption && (
                  <p className="text-xs text-muted-foreground">{post.caption}</p>
                )}
              </div>
            ),
          )}
        </div>
      )}
    </section>
  );
}
