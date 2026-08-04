"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { levelLabel } from "@/lib/level";
import { cancelPairAction } from "./actions";

type MyPair = {
  id: string;
  fantasyName: string | null;
  placed: boolean;
  players: { firstName: string; lastName: string; level: string }[];
};

export function MyPairs({
  tournamentId,
  pairs,
}: {
  tournamentId: string;
  pairs: MyPair[];
}) {
  const [isPending, startTransition] = useTransition();

  if (pairs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Non hai ancora iscritto nessuna coppia a questo torneo.
      </p>
    );
  }

  function cancel(pairId: string) {
    startTransition(async () => {
      try {
        await cancelPairAction(tournamentId, pairId);
        toast.success("Iscrizione annullata.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  return (
    <div className="flex flex-col divide-y rounded-md border">
      {pairs.map((pair) => (
        <div key={pair.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
          <div>
            <span>
              {pair.players
                .map((p) => `${p.firstName} ${p.lastName} (${levelLabel[p.level as keyof typeof levelLabel]})`)
                .join(" + ")}
            </span>
            {pair.players.length === 1 && (
              <Badge variant="outline" className="ml-2">
                In cerca di compagno
              </Badge>
            )}
            {pair.placed && (
              <Badge variant="secondary" className="ml-2">
                Tavolo assegnato
              </Badge>
            )}
            {pair.fantasyName && (
              <p className="text-xs text-muted-foreground">
                Squadra: &quot;{pair.fantasyName}&quot;
              </p>
            )}
          </div>
          <Button
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={() => cancel(pair.id)}
          >
            Annulla
          </Button>
        </div>
      ))}
    </div>
  );
}
