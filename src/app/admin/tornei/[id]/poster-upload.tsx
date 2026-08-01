"use client";

import { useRef, useTransition } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { uploadPoster } from "../actions";

export function PosterUpload({
  tournamentId,
  currentUrl,
}: {
  tournamentId: string;
  currentUrl: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-3">
      {currentUrl ? (
        <div className="relative h-48 w-36 overflow-hidden rounded-md border">
          <Image
            src={currentUrl}
            alt="Locandina del torneo"
            fill
            className="object-cover"
            sizes="144px"
          />
        </div>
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
          {isPending ? "Caricamento…" : "Carica"}
        </Button>
      </form>
    </div>
  );
}
