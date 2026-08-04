"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { UniscitiContent } from "@/lib/validation/page-content";
import { saveUniscitiContent } from "../actions";

export function UniscitiContentForm({ content }: { content: UniscitiContent }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await saveUniscitiContent(formData);
            toast.success("Contenuto salvato.");
            router.refresh();
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Titolo</Label>
        <Input id="title" name="title" required defaultValue={content.title} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="intro">Testo introduttivo</Label>
        <Textarea id="intro" name="intro" rows={3} defaultValue={content.intro} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="benefits">Vantaggi del socio (una voce per riga)</Label>
        <Textarea
          id="benefits"
          name="benefits"
          rows={4}
          placeholder={"Priorità su viaggi e tornei\nSconti riservati ai soci\nEventi esclusivi"}
          defaultValue={content.benefits}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="feeAnnual">Quota associativa (testo libero)</Label>
        <Input
          id="feeAnnual"
          name="feeAnnual"
          placeholder="Es. 30€ / anno"
          defaultValue={content.feeAnnual}
        />
      </div>

      <div className="rounded-md border border-dashed p-3">
        <p className="mb-3 text-sm font-medium">Dati per il bonifico</p>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="beneficiario">Intestatario del conto</Label>
            <Input id="beneficiario" name="beneficiario" defaultValue={content.beneficiario} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="iban">IBAN</Label>
            <Input
              id="iban"
              name="iban"
              placeholder="IT00A0000000000000000000000"
              defaultValue={content.iban}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="causaleNote">Causale da indicare (facoltativo)</Label>
            <Input
              id="causaleNote"
              name="causaleNote"
              placeholder="Es. Tesseramento [nome e cognome]"
              defaultValue={content.causaleNote}
            />
          </div>
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : "Salva"}
      </Button>
    </form>
  );
}
