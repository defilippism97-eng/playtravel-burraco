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
import { tripTypeOptions } from "@/lib/trip-type";
import type { TripType } from "@/generated/prisma/enums";
import { AddressMapPicker } from "@/components/address-map-picker";
import { isRedirectError } from "@/lib/is-redirect-error";
import { createTrip, updateTrip } from "./actions";

type TripFormValues = {
  title: string;
  subtitle: string;
  type: TripType;
  dateStart: string; // "YYYY-MM-DD"
  dateEnd: string;
  location: string;
  address: string;
  lat: number | null;
  lng: number | null;
  description: string;
  includes: string; // una voce per riga
  maxParticipants: string;
  priceCents: string; // euro, es. "350.00"
};

export function TripForm({
  defaultValues,
  tripId,
  submitLabel,
}: {
  defaultValues?: Partial<TripFormValues>;
  tripId?: string;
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
            if (tripId) {
              await updateTrip(tripId, formData);
            } else {
              await createTrip(formData);
            }
            toast.success("Viaggio salvato.");
            router.refresh();
          } catch (error) {
            if (isRedirectError(error)) throw error;
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Titolo</Label>
        <Input id="title" name="title" required defaultValue={defaultValues?.title} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="subtitle">Sottotitolo (facoltativo)</Label>
        <Input id="subtitle" name="subtitle" defaultValue={defaultValues?.subtitle} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="type">Tipologia</Label>
          <Select name="type" defaultValue={defaultValues?.type} required>
            <SelectTrigger id="type" className="w-full">
              <SelectValue placeholder="Scegli la tipologia" />
            </SelectTrigger>
            <SelectContent>
              {tripTypeOptions.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="location">Destinazione</Label>
          <Input
            id="location"
            name="location"
            required
            placeholder="Es. Sharm el Sheikh, Egitto"
            defaultValue={defaultValues?.location}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Indirizzo puntuale sulla mappa (facoltativo)</Label>
        <p className="text-xs text-muted-foreground">
          Utile per una struttura precisa (es. l&apos;hotel). Non sostituisce
          la destinazione qui sopra, che resta il nome mostrato nella scheda.
        </p>
        <AddressMapPicker
          addressInputName="address"
          latInputName="lat"
          lngInputName="lng"
          defaultAddress={defaultValues?.address}
          defaultLat={defaultValues?.lat}
          defaultLng={defaultValues?.lng}
          required={false}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="dateStart">Data inizio</Label>
          <Input
            id="dateStart"
            name="dateStart"
            type="date"
            required
            defaultValue={defaultValues?.dateStart}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="dateEnd">Data fine</Label>
          <Input
            id="dateEnd"
            name="dateEnd"
            type="date"
            required
            defaultValue={defaultValues?.dateEnd}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Descrizione del pacchetto</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          placeholder="Il pacchetto, i tornei di burraco previsti, altre attività (padel, beach volley, serate giochi…)"
          defaultValue={defaultValues?.description}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="includes">Cosa è incluso (una voce per riga)</Label>
        <Textarea
          id="includes"
          name="includes"
          rows={4}
          placeholder={"Volo\nHotel\nTrattamento pensione completa\nAssistenza in loco"}
          defaultValue={defaultValues?.includes}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="maxParticipants">
            Numero massimo di partecipanti (facoltativo)
          </Label>
          <Input
            id="maxParticipants"
            name="maxParticipants"
            type="number"
            min={1}
            defaultValue={defaultValues?.maxParticipants}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="priceCents">Quota a persona € (facoltativa)</Label>
          <Input
            id="priceCents"
            name="priceCents"
            type="number"
            step="0.01"
            min={0}
            placeholder="350.00"
            defaultValue={defaultValues?.priceCents}
          />
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : submitLabel}
      </Button>
    </form>
  );
}
