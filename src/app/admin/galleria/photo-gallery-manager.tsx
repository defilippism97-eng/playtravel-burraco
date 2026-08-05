"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmButton } from "@/components/confirm-button";
import { focalObjectPosition } from "@/lib/focal-position";
import { compressVideoIfNeeded } from "@/lib/client-video-compress";
import { XIcon, ArrowUpIcon, ArrowDownIcon, RotateCcwIcon, PlayIcon } from "lucide-react";
import type { GalleryCategory } from "@/generated/prisma/enums";
import {
  addGalleryPost,
  removeGalleryPost,
  restoreGalleryPost,
  permanentlyDeleteGalleryPost,
  moveGalleryPost,
} from "./actions";

type Post = {
  id: string;
  caption: string | null;
  media: { url: string; kind: string; focalX: number; focalY: number };
};

export function PhotoGalleryManager({
  category,
  items,
  trashedItems,
}: {
  category: GalleryCategory;
  items: Post[];
  trashedItems: Post[];
}) {
  const [isPending, startTransition] = useTransition();
  const [showTrash, setShowTrash] = useState(false);
  const [compressProgress, setCompressProgress] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function run(fn: () => Promise<void>) {
    startTransition(async () => {
      try {
        await fn();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">Nessun contenuto in questa categoria.</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((post, i) => (
          <div key={post.id} className="flex flex-col gap-1.5 rounded-md border p-2">
            <div className="relative aspect-square w-full overflow-hidden rounded bg-muted">
              {post.media.kind === "VIDEO" ? (
                <>
                  <video src={post.media.url} className="h-full w-full object-cover" muted />
                  <PlayIcon className="absolute inset-0 m-auto size-8 text-white drop-shadow" />
                </>
              ) : (
                <Image
                  src={post.media.url}
                  alt={post.caption ?? ""}
                  fill
                  sizes="150px"
                  style={{ objectFit: "cover", objectPosition: focalObjectPosition(post.media) }}
                />
              )}
            </div>
            {post.caption && <p className="line-clamp-2 text-xs text-muted-foreground">{post.caption}</p>}
            <div className="flex items-center justify-between gap-1">
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  disabled={i === 0 || isPending}
                  onClick={() => run(() => moveGalleryPost(post.id, "up"))}
                  aria-label="Sposta su"
                >
                  <ArrowUpIcon />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  disabled={i === items.length - 1 || isPending}
                  onClick={() => run(() => moveGalleryPost(post.id, "down"))}
                  aria-label="Sposta giù"
                >
                  <ArrowDownIcon />
                </Button>
              </div>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={isPending}
                onClick={() => run(() => removeGalleryPost(post.id))}
                aria-label="Rimuovi (recuperabile dal cestino)"
              >
                <XIcon />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <form
        ref={formRef}
        action={(formData) =>
          run(async () => {
            const file = formData.get("file");
            if (file instanceof File && file.type.startsWith("video/")) {
              setCompressProgress(0);
              try {
                const compressed = await compressVideoIfNeeded(file, setCompressProgress);
                formData.set("file", compressed);
              } finally {
                setCompressProgress(null);
              }
            }
            await addGalleryPost(category, formData);
            formRef.current?.reset();
          })
        }
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input type="file" name="file" accept="image/*,video/*" required className="text-sm" />
        <Input name="caption" placeholder="Didascalia (facoltativa)" className="sm:max-w-xs" />
        <Button type="submit" size="sm" variant="outline" disabled={isPending}>
          {compressProgress != null
            ? `Compressione video… ${Math.round(compressProgress * 100)}%`
            : isPending
              ? "Caricamento…"
              : "Aggiungi"}
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">
        Video fino a 60MB. I video oltre 8MB vengono compressi
        automaticamente nel browser prima del caricamento (può richiedere
        qualche minuto per file grandi).
      </p>

      <div className="mt-2 flex flex-col gap-2 border-t pt-3">
        <Button
          type="button"
          variant="link"
          size="sm"
          className="w-fit px-0"
          onClick={() => setShowTrash((v) => !v)}
        >
          {showTrash ? "Nascondi" : "Mostra"} cestino ({trashedItems.length})
        </Button>
        {showTrash && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {trashedItems.length === 0 && (
              <p className="col-span-full text-sm text-muted-foreground">Cestino vuoto.</p>
            )}
            {trashedItems.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-1.5 rounded-md border border-dashed p-2 opacity-70"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded bg-muted">
                  {post.media.kind === "VIDEO" ? (
                    <video src={post.media.url} className="h-full w-full object-cover" muted />
                  ) : (
                    <Image
                      src={post.media.url}
                      alt=""
                      fill
                      sizes="150px"
                      style={{ objectFit: "cover", objectPosition: focalObjectPosition(post.media) }}
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => run(() => restoreGalleryPost(post.id))}
                    aria-label="Ripristina"
                  >
                    <RotateCcwIcon />
                  </Button>
                  <ConfirmButton
                    triggerLabel="Elimina"
                    triggerSize="sm"
                    title="Eliminare definitivamente?"
                    description="Non potrà più essere ripristinato."
                    confirmLabel="Elimina definitivamente"
                    onConfirm={() => permanentlyDeleteGalleryPost(post.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
