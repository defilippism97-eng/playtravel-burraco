"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
import { timeSlotOptions, venueLabel, venueOptions } from "@/lib/tournament-venue";
import { teamFormatOptions, buffetModeOptions } from "@/lib/tournament-format";
import type { TimeSlot, TournamentTeamFormat, BuffetMode } from "@/generated/prisma/enums";
import { AddressMapPicker } from "@/components/address-map-picker";
import { createTournament, updateTournament } from "./actions";

type TournamentFormValues = {
  title: string;
  dateTime: string; // "YYYY-MM-DDTHH:mm"
  venueId: string;
  timeSlot: TimeSlot;
  format: string;
  teamFormat: TournamentTeamFormat;
  schedule: string;
  infoText: string;
  feeTournament: string; // euro, es. "15.00"
  feeBuffet: string;
  buffetMode: BuffetMode;
  tableCount: number;
};

export function TournamentForm({
  defaultValues,
  tournamentId,
  venues,
  submitLabel,
}: {
  defaultValues?: Partial<TournamentFormValues>;
  tournamentId?: string;
  venues: { id: string; name: string; area: string }[];
  submitLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [venueMode, setVenueMode] = useState<"existing" | "new">(
    defaultValues?.venueId || venues.length > 0 ? "existing" : "new",
  );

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

      <div className="flex flex-col gap-2">
        <Label>Sede</Label>
        <input type="hidden" name="venueMode" value={venueMode} />
        {venues.length > 0 && (
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={venueMode === "existing" ? "default" : "outline"}
              onClick={() => setVenueMode("existing")}
            >
              Sede salvata
            </Button>
            <Button
              type="button"
              size="sm"
              variant={venueMode === "new" ? "default" : "outline"}
              onClick={() => setVenueMode("new")}
            >
              Nuovo indirizzo
            </Button>
          </div>
        )}

        {venueMode === "existing" ? (
          venues.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nessuna sede creata ancora.{" "}
              <Link href="/admin/sedi/nuovo" className="underline" target="_blank">
                Crea la prima sede
              </Link>
              , poi ricarica questa pagina.
            </p>
          ) : (
            <Select name="venueId" defaultValue={defaultValues?.venueId} required>
              <SelectTrigger id="venueId" className="w-full">
                <SelectValue placeholder="Scegli la sede" />
              </SelectTrigger>
              <SelectContent>
                {venues.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name} — {venueLabel[v.area as keyof typeof venueLabel]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        ) : (
          <div className="flex flex-col gap-3 rounded-md border p-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="venueArea">Area (per i filtri pubblici)</Label>
              <Select name="venueArea" required>
                <SelectTrigger id="venueArea" className="w-full">
                  <SelectValue placeholder="Scegli l'area" />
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
              <Label htmlFor="venueName">Nome struttura</Label>
              <Input
                id="venueName"
                name="venueName"
                required
                placeholder="Es. Circolo ARCI Frascati"
              />
            </div>
            <AddressMapPicker
              addressInputName="venueAddress"
              latInputName="venueLat"
              lngInputName="venueLng"
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="saveToDirectory" className="h-4 w-4" />
              Salva in rubrica per riusarla in futuro
            </label>
          </div>
        )}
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
        <Label htmlFor="teamFormat">Formato torneo (per l&apos;esportazione)</Label>
        <Select name="teamFormat" defaultValue={defaultValues?.teamFormat ?? "COPPIE"} required>
          <SelectTrigger id="teamFormat" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {teamFormatOptions.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
        <Label htmlFor="buffetMode">Buffet</Label>
        <Select name="buffetMode" defaultValue={defaultValues?.buffetMode ?? "NESSUNO"} required>
          <SelectTrigger id="buffetMode" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {buffetModeOptions.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      <div className="flex flex-col gap-2">
        <Label htmlFor="tableCount">Numero massimo di tavoli</Label>
        <Input
          id="tableCount"
          name="tableCount"
          type="number"
          min={1}
          max={60}
          required
          defaultValue={defaultValues?.tableCount ?? 12}
        />
        <p className="text-xs text-muted-foreground">
          Tetto massimo, non un numero fisso: i tavoli effettivamente usati
          dipendono dalle adesioni (4 posti ciascuno).
        </p>
      </div>

      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : submitLabel}
      </Button>
    </form>
  );
}
