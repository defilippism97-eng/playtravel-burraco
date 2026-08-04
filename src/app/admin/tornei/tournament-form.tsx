"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { venueOptions, timeSlotOptions } from "@/lib/tournament-venue";
import type { TournamentVenue, TimeSlot } from "@/generated/prisma/enums";
import { createTournament, updateTournament } from "./actions";

type TournamentFormValues = {
  title: string;
  dateTime: string; // "YYYY-MM-DDTHH:mm"
  venue: TournamentVenue;
  timeSlot: TimeSlot;
  locationName: string;
  address: string;
  format: string;
  schedule: string;
  infoText: string;
  feeTournament: string; // euro, es. "15.00"
  feeBuffet: string;
  tableCount: number;
  seatsPerTable: number;
};

export function TournamentForm({
  defaultValues,
  tournamentId,
  submitLabel,
}: {
  defaultValues?: Partial<TournamentFormValues>;
  tournamentId?: string;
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
            if (tournamentId) {
              await updateTournament(tournamentId, formData);
            } else {
              await createTournament(formData);
            }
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
          <Label htmlFor="timeSlot">Fascia oraria</Label>
          <Select name="timeSlot" defaultValue={defaultValues?.timeSlot} required>
            <SelectTrigger id="timeSlot" className="w-full">
              <SelectValue placeholder="Scegli la fascia oraria" />
            </SelectTrigger>
            <SelectContent>
              {timeSlotOptions.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="venue">Sede</Label>
          <Select name="venue" defaultValue={defaultValues?.venue} required>
            <SelectTrigger id="venue" className="w-full">
              <SelectValue placeholder="Scegli la sede" />
            </SelectTrigger>
            <SelectContent>
              {venueOptions.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="locationName">Nome della struttura</Label>
          <Input
            id="locationName"
            name="locationName"
            required
            placeholder="Es. Circolo Ricreativo XYZ"
            defaultValue={defaultValues?.locationName}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="address">Indirizzo (per la mappa)</Label>
        <Input
          id="address"
          name="address"
          required
          placeholder="Via Roma 1, Frascati"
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
        <Label htmlFor="schedule">Programma orario (facoltativo)</Label>
        <Textarea
          id="schedule"
          name="schedule"
          placeholder={"Es. 15:00 accoglienza\n15:30 inizio torneo\n19:00 buffet"}
          defaultValue={defaultValues?.schedule}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="feeTournament">Quota torneo € (facoltativo)</Label>
          <Input
            id="feeTournament"
            name="feeTournament"
            type="number"
            step="0.01"
            min={0}
            placeholder="15.00"
            defaultValue={defaultValues?.feeTournament}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="feeBuffet">Quota buffet € (facoltativo)</Label>
          <Input
            id="feeBuffet"
            name="feeBuffet"
            type="number"
            step="0.01"
            min={0}
            placeholder="10.00"
            defaultValue={defaultValues?.feeBuffet}
          />
        </div>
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
