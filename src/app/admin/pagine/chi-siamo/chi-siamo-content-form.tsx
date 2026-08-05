"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ChiSiamoContent } from "@/lib/validation/page-content";
import { saveChiSiamoContent } from "../actions";

export function ChiSiamoContentForm({ content }: { content: ChiSiamoContent }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await saveChiSiamoContent(formData);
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
        <Label htmlFor="missionTitle">Titolo mission</Label>
        <Input
          id="missionTitle"
          name="missionTitle"
          required
          defaultValue={content.missionTitle}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="missionBody">Testo mission</Label>
        <Textarea
          id="missionBody"
          name="missionBody"
          required
          rows={4}
          defaultValue={content.missionBody}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="storiaTitle">Titolo storia</Label>
        <Input
          id="storiaTitle"
          name="storiaTitle"
          required
          defaultValue={content.storiaTitle}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="storiaBody">Testo storia</Label>
        <Textarea
          id="storiaBody"
          name="storiaBody"
          rows={5}
          defaultValue={content.storiaBody}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="presidenteName">Nome del presidente</Label>
          <Input
            id="presidenteName"
            name="presidenteName"
            defaultValue={content.presidenteName}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="presidenteRole">Ruolo</Label>
          <Input
            id="presidenteRole"
            name="presidenteRole"
            defaultValue={content.presidenteRole}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="presidenteEmail">Email</Label>
          <Input
            id="presidenteEmail"
            name="presidenteEmail"
            type="email"
            defaultValue={content.presidenteEmail}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="presidentePhone">Telefono</Label>
          <Input
            id="presidentePhone"
            name="presidentePhone"
            defaultValue={content.presidentePhone}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="presidenteDescription">
          Descrizione (accanto alla foto)
        </Label>
        <Textarea
          id="presidenteDescription"
          name="presidenteDescription"
          rows={4}
          defaultValue={content.presidenteDescription}
        />
      </div>

      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : "Salva testo"}
      </Button>
    </form>
  );
}
