"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { HomeContent } from "@/lib/validation/page-content";
import { saveHomeContent } from "../actions";

export function HomeContentForm({ content }: { content: HomeContent }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await saveHomeContent(formData);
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
        <Label htmlFor="heroEyebrow">Etichetta sopra il titolo</Label>
        <Input
          id="heroEyebrow"
          name="heroEyebrow"
          required
          defaultValue={content.heroEyebrow}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="heroTitle">Titolo</Label>
        <Input
          id="heroTitle"
          name="heroTitle"
          required
          defaultValue={content.heroTitle}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="heroSubtitle">Sottotitolo</Label>
        <Textarea
          id="heroSubtitle"
          name="heroSubtitle"
          required
          defaultValue={content.heroSubtitle}
        />
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : "Salva testo"}
      </Button>
    </form>
  );
}
