"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FocalPointPicker } from "@/components/focal-point-picker";
import { updateMediaFocalPoint } from "@/app/admin/media-actions";

export function MediaFieldEditor({
  label,
  media,
  uploadAction,
}: {
  label: string;
  media: { id: string; url: string; focalX: number; focalY: number } | null;
  uploadAction: (formData: FormData) => Promise<void>;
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
              await uploadAction(formData);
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
