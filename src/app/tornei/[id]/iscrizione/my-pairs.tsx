"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/confirm-button";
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
  const router = useRouter();

  if (pairs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Non hai ancora iscritto nessuna coppia a questo torneo.
      </p>
    );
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
          <ConfirmButton
            triggerLabel="Annulla"
            title="Annullare questa iscrizione?"
            description="La coppia verrà rimossa dal torneo. Potrai iscriverti di nuovo in seguito, se restano posti liberi."
            confirmLabel="Annulla iscrizione"
            onConfirm={async () => {
              await cancelPairAction(tournamentId, pair.id);
              toast.success("Iscrizione annullata.");
              router.refresh();
            }}
          />
        </div>
      ))}
    </div>
  );
}
