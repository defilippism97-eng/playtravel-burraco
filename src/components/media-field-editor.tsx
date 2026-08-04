"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FocalPointPicker } from "@/components/focal-point-picker";
import { updateMediaFocalPoint } from "@/app/admin/media-actions";

type UploadAction =
  | ((formData: FormData) => Promise<void>)
  | ((ownerId: string, formData: FormData) => Promise<void>);

export function MediaFieldEditor({
  label,
  media,
  uploadAction,
  ownerId,
}: {
  label: string;
  media: { id: string; url: string; focalX: number; focalY: number } | null;
  uploadAction: UploadAction;
  // Se l'azione richiede un id (es. il viaggio a cui appartiene la
  // locandina), passalo qui: il binding avviene qui, lato client, mai nel
  // Server Component chiamante — vedi nota su closure/encryption delle
  // server action in Next.js.
  ownerId?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{label}</p>
      {media ? (
        <FocalPointPicker
          url={media.url}
          focalX={media.focalX}
          focalY={media.focalY}
          alt={label}
          onChange={(x, y) => updateMediaFocalPoint(media.id, x, y)}
        />
      ) : (
        <div className="flex h-32 w-48 items-center justify-center rounded-md border border-dashed text-center text-xs text-muted-foreground">
          Nessuna immagine
        </div>
      )}
      <form
        ref={formRef}
        action={(formData) =>
          startTransition(async () => {
            try {
              if (ownerId) {
                await (uploadAction as (id: string, fd: FormData) => Promise<void>)(
                  ownerId,
                  formData,
                );
              } else {
                await (uploadAction as (fd: FormData) => Promise<void>)(formData);
              }
              toast.success("Immagine caricata.");
              formRef.current?.reset();
            } catch (error) {
              toast.error(
                error instanceof Error ? error.message : "Errore imprevisto.",
              );
            }
          })
        }
        className="flex items-center gap-2"
      >
        <input
          type="file"
          name="file"
          accept="image/*"
          required
          className="text-sm"
        />
        <Button type="submit" size="sm" variant="outline" disabled={isPending}>
          {isPending ? "Caricamento…" : media ? "Sostituisci" : "Carica"}
        </Button>
      </form>
    </div>
  );
}
