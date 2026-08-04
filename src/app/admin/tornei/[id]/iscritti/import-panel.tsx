"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmButton } from "@/components/confirm-button";
import { formatTournamentDateTime } from "@/lib/datetime";
import {
  importParticipantsAction,
  deleteImportBatchAction,
} from "./actions";

type ImportBatchSummary = {
  id: string;
  createdAt: Date;
  pairCount: number;
};

export function ImportPanel({
  tournamentId,
  batches,
}: {
  tournamentId: string;
  batches: ImportBatchSummary[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Solo per test: carica un file Excel nello stesso formato
        dell&apos;esportazione. Le persone create non hanno un account e
        l&apos;intero import può essere rimosso in blocco in qualsiasi
        momento.
      </p>
      <form
        ref={formRef}
        className="flex flex-wrap items-end gap-3"
        action={(formData) =>
          startTransition(async () => {
            try {
              const result = await importParticipantsAction(tournamentId, formData);
              toast.success(`Importate ${result.createdPairs} coppie/gruppi.`);
              formRef.current?.reset();
              router.refresh();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
            }
          })
        }
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="import-file">File Excel</Label>
          <Input id="import-file" name="file" type="file" accept=".xlsx,.xls,.csv" required />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Importazione…" : "Importa"}
        </Button>
      </form>

      {batches.length > 0 && (
        <div className="flex flex-col divide-y rounded-md border">
          {batches.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-2 p-2 text-sm">
              <span>
                {formatTournamentDateTime(b.createdAt)} · {b.pairCount} coppie/gruppi
              </span>
              <ConfirmButton
                triggerLabel="Rimuovi batch"
                triggerVariant="outline"
                title="Rimuovere questo import di test?"
                description="Vengono eliminate tutte le coppie, le iscrizioni e le anagrafiche create da questa importazione. L'azione non è reversibile."
                confirmLabel="Rimuovi"
                onConfirm={async () => {
                  await deleteImportBatchAction(tournamentId, b.id);
                  toast.success("Batch di importazione rimosso.");
                  router.refresh();
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
