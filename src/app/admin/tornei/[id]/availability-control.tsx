"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { availabilityOptions } from "@/lib/tournament-availability";
import type { TournamentAvailability } from "@/generated/prisma/enums";
import { setTournamentAvailability } from "../actions";

export function AvailabilityControl({
  tournamentId,
  availability,
}: {
  tournamentId: string;
  availability: TournamentAvailability;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">Disponibilità posti (manuale)</p>
      <Select
        defaultValue={availability}
        disabled={isPending}
        onValueChange={(value) =>
          startTransition(async () => {
            await setTournamentAvailability(
              tournamentId,
              value as TournamentAvailability,
            );
            toast.success("Disponibilità aggiornata.");
          })
        }
      >
        <SelectTrigger className="w-full sm:w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {availabilityOptions.map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        Le iscrizioni avvengono via WhatsApp: aggiorna questo stato a mano man
        mano che ricevi adesioni, per comunicarlo ai visitatori del sito.
      </p>
    </div>
  );
}
