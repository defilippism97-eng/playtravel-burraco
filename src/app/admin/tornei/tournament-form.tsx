"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type TournamentFormValues = {
  title: string;
  dateTime: string; // "YYYY-MM-DDTHH:mm"
  location: string;
  address: string;
  format: string;
  infoText: string;
  tableCount: number;
  seatsPerTable: number;
};

export function TournamentForm({
  defaultValues,
  action,
  submitLabel,
}: {
  defaultValues?: Partial<TournamentFormValues>;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await action(formData);
            toast.success("Torneo salvato.");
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
        <Input
          id="title"
          name="title"
          required
          defaultValue={defaultValues?.title}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="dateTime">Data e ora</Label>
          <Input
            id="dateTime"
            name="dateTime"
            type="datetime-local"
            required
            defaultValue={defaultValues?.dateTime}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            name="location"
            required
            placeholder="Es. Circolo Ricreativo XYZ"
            defaultValue={defaultValues?.location}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="address">Indirizzo (per la mappa)</Label>
        <Input
          id="address"
          name="address"
          required
          placeholder="Via Roma 1, Milano"
          defaultValue={defaultValues?.address}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="format">Tipologia torneo</Label>
        <Textarea
          id="format"
          name="format"
          required
          placeholder="Es. Torneo a coppie fisse, 6 mani da 100 punti"
          defaultValue={defaultValues?.format}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="infoText">Altre informazioni (facoltativo)</Label>
        <Textarea
          id="infoText"
          name="infoText"
          placeholder="Es. È prevista cena sociale, pausa alle 21:00…"
          defaultValue={defaultValues?.infoText}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tableCount">Numero di tavoli</Label>
          <Input
            id="tableCount"
            name="tableCount"
            type="number"
            min={1}
            max={60}
            required
            defaultValue={defaultValues?.tableCount ?? 12}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="seatsPerTable">Posti per tavolo</Label>
          <Input
            id="seatsPerTable"
            name="seatsPerTable"
            type="number"
            min={2}
            max={8}
            required
            defaultValue={defaultValues?.seatsPerTable ?? 4}
          />
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : submitLabel}
      </Button>
    </form>
  );
}
