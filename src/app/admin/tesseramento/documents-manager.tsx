"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmButton } from "@/components/confirm-button";
import { uploadMembershipDocument, deleteMembershipDocument } from "./documents-actions";

export function DocumentsManager({
  documents,
}: {
  documents: { id: string; label: string; url: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-3">
      {documents.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nessun documento caricato: la dichiarazione di consenso nel form
          di tesseramento resta senza link.
        </p>
      )}
      <div className="flex flex-col divide-y">
        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <a href={doc.url} target="_blank" rel="noreferrer" className="underline">
              {doc.label}
            </a>
            <ConfirmButton
              triggerLabel="Elimina"
              triggerVariant="ghost"
              triggerSize="sm"
              title="Eliminare questo documento?"
              description="Il link nella dichiarazione di consenso smetterà di funzionare finché non ne carichi uno nuovo."
              confirmLabel="Elimina"
              onConfirm={async () => {
                await deleteMembershipDocument(doc.id);
                toast.success("Documento eliminato.");
                router.refresh();
              }}
            />
          </div>
        ))}
      </div>

      <form
        ref={formRef}
        action={(formData) =>
          startTransition(async () => {
            try {
              await uploadMembershipDocument(formData);
              toast.success("Documento caricato.");
              formRef.current?.reset();
              router.refresh();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
            }
          })
        }
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex flex-1 flex-col gap-2">
          <Input name="label" placeholder="Es. Statuto associazione" required />
        </div>
        <Input name="file" type="file" accept=".pdf,.doc,.docx" required className="text-sm" />
        <Button type="submit" size="sm" variant="outline" disabled={isPending}>
          {isPending ? "Caricamento…" : "Carica"}
        </Button>
      </form>
    </div>
  );
}
