"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { focalObjectPosition } from "@/lib/focal-position";
import { XIcon, ArrowUpIcon, ArrowDownIcon } from "lucide-react";

type GalleryItemData = {
  id: string;
  media: { url: string; focalX: number; focalY: number };
};

type AddAction =
  | ((formData: FormData) => Promise<void>)
  | ((ownerId: string, formData: FormData) => Promise<void>);

export function GalleryManager({
  items,
  addAction,
  removeAction,
  moveAction,
  ownerId,
}: {
  items: GalleryItemData[];
  addAction: AddAction;
  removeAction: (id: string) => Promise<void>;
  moveAction: (id: string, direction: "up" | "down") => Promise<void>;
  // Vedi nota in MediaFieldEditor: il binding di un id a un'azione avviene
  // sempre qui, lato client, mai nel Server Component chiamante.
  ownerId?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function run(fn: () => Promise<void>) {
    startTransition(async () => {
      try {
        await fn();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Errore imprevisto.",
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nessuna foto nella galleria.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item, i) => (
          <div
            key={item.id}
            className="flex flex-col gap-1.5 rounded-md border p-2"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded bg-muted">
              <Image
                src={item.media.url}
                alt=""
                fill
                sizes="150px"
                style={{
                  objectFit: "cover",
                  objectPosition: focalObjectPosition(item.media),
                }}
              />
              {i === 0 && (
                <span className="absolute top-1 left-1 rounded bg-brand-gold px-1.5 py-0.5 text-[10px] font-semibold text-brand-navy-deep">
                  Copertina
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-1">
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  disabled={i === 0 || isPending}
                  onClick={() => run(() => moveAction(item.id, "up"))}
                  aria-label="Sposta su"
                >
                  <ArrowUpIcon />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  disabled={i === items.length - 1 || isPending}
                  onClick={() => run(() => moveAction(item.id, "down"))}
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
                onClick={() => run(() => removeAction(item.id))}
                aria-label="Elimina"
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
            if (ownerId) {
              await (addAction as (id: string, fd: FormData) => Promise<void>)(
                ownerId,
                formData,
              );
            } else {
              await (addAction as (fd: FormData) => Promise<void>)(formData);
            }
            formRef.current?.reset();
          })
        }
        className="flex items-center gap-2"
      >
        <input
          type="file"
          name="files"
          accept="image/*"
          multiple
          required
          className="text-sm"
        />
        <Button type="submit" size="sm" variant="outline" disabled={isPending}>
          {isPending ? "Caricamento…" : "Aggiungi foto"}
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">
        La prima foto (in alto a sinistra) è usata come copertina. Usa le
        frecce per riordinare.
      </p>
    </div>
  );
}
