"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FocalPointPicker } from "@/components/focal-point-picker";
import { uploadPoster } from "../actions";
import { updateMediaFocalPoint } from "@/app/admin/media-actions";

export function PosterUpload({
  tournamentId,
  poster,
}: {
  tournamentId: string;
  poster: { id: string; url: string; focalX: number; focalY: number } | null;
}) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-3">
      {poster ? (
        <FocalPointPicker
          url={poster.url}
          focalX={poster.focalX}
          focalY={poster.focalY}
          alt="Locandina del torneo"
          onChange={(x, y) => updateMediaFocalPoint(poster.id, x, y)}
        />
      ) : (
        <div className="flex h-48 w-36 items-center justify-center rounded-md border border-dashed text-center text-xs text-muted-foreground">
          Nessuna locandina
        </div>
      )}
      <form
        ref={formRef}
        action={(formData) =>
          startTransition(async () => {
            try {
              await uploadPoster(tournamentId, formData);
              toast.success("Locandina caricata.");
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
          name="poster"
          accept="image/*"
          required
          className="text-sm"
        />
        <Button type="submit" size="sm" disabled={isPending} variant="outline">
          {isPending ? "Caricamento…" : poster ? "Sostituisci" : "Carica"}
        </Button>
      </form>
    </div>
  );
}
