"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddressMapPicker } from "@/components/address-map-picker";
import { venueOptions } from "@/lib/tournament-venue";
import type { TournamentVenue } from "@/generated/prisma/enums";
import { isRedirectError } from "@/lib/is-redirect-error";
import { createVenue, updateVenue } from "./actions";

export function VenueForm({
  defaultValues,
  venueId,
  submitLabel,
}: {
  defaultValues?: {
    area?: TournamentVenue;
    name?: string;
    address?: string;
    lat?: number | null;
    lng?: number | null;
  };
  venueId?: string;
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
            if (venueId) {
              await updateVenue(venueId, formData);
            } else {
              await createVenue(formData);
            }
            toast.success("Sede salvata.");
            router.refresh();
          } catch (error) {
            if (isRedirectError(error)) throw error;
            toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
          }
        })
      }
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="area">Area (filtro pubblico)</Label>
        <Select name="area" defaultValue={defaultValues?.area} required>
          <SelectTrigger id="area" className="w-full">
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
        <Label htmlFor="name">Nome della struttura</Label>
        <Input
          id="name"
          name="name"
          required
          placeholder="Es. Circolo Ricreativo XYZ"
          defaultValue={defaultValues?.name}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Indirizzo</Label>
        <AddressMapPicker
          addressInputName="address"
          latInputName="lat"
          lngInputName="lng"
          defaultAddress={defaultValues?.address}
          defaultLat={defaultValues?.lat}
          defaultLng={defaultValues?.lng}
        />
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Salvataggio…" : submitLabel}
      </Button>
    </form>
  );
}
