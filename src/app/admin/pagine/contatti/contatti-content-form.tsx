"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContattiContent } from "@/lib/validation/page-content";
import { saveContattiContent } from "../actions";

export function ContattiContentForm({ content }: { content: ContattiContent }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await saveContattiContent(formData);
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
        <Label htmlFor="body">Testo</Label>
        <Textarea id="body" name="body" rows={3} defaultValue={content.body} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="facebookUrl">Link Facebook</Label>
        <Input
          id="facebookUrl"
          name="facebookUrl"
          type="url"
          defaultValue={content.facebookUrl}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="whatsappUrl">Link canale WhatsApp</Label>
        <Input
          id="whatsappUrl"
          name="whatsappUrl"
          type="url"
          defaultValue={content.whatsappUrl}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="contactEmail">Email di contatto (pulsante)</Label>
        <Input
          id="contactEmail"
          name="contactEmail"
          type="email"
          defaultValue={content.contactEmail}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="contactPhone">
          Numero WhatsApp di contatto (pulsante, es. 393476294402)
        </Label>
        <Input
          id="contactPhone"
          name="contactPhone"
          defaultValue={content.contactPhone}
        />
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : "Salva"}
      </Button>
    </form>
  );
}
