"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { EditRegistrationDialog } from "./edit-registration-dialog";
import { levelLabel } from "@/lib/level";
import { cancelRegistrationAction } from "./actions";
import type { Level } from "@/generated/prisma/enums";

type MyRegistration = {
  id: string;
  firstName: string;
  lastName: string;
  declaredLevel: Level;
  allowReassignment: boolean;
  buffetOptIn: boolean;
  mine: boolean;
};

type MyPair = {
  id: string;
  fantasyName: string | null;
  placed: boolean;
  registrations: MyRegistration[];
};

export function MyPairs({
  tournamentId,
  pairs,
  showBuffetOptIn,
}: {
  tournamentId: string;
  pairs: MyPair[];
  showBuffetOptIn: boolean;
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
        <div key={pair.id} className="flex flex-col gap-2 p-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            {pair.registrations.length === 1 && (
              <Badge variant="outline">In cerca di compagno</Badge>
            )}
            {pair.placed && <Badge variant="secondary">Tavolo assegnato</Badge>}
            {pair.fantasyName && (
              <span className="text-xs text-muted-foreground">
                Squadra: &quot;{pair.fantasyName}&quot;
              </span>
            )}
          </div>
          {pair.registrations.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/40 p-2"
            >
              <span>
                {r.firstName} {r.lastName} ({levelLabel[r.declaredLevel]})
                {!r.mine && (
                  <Badge variant="outline" className="ml-2 text-[10px]">
                    Aggiunto/a da un altro iscritto
                  </Badge>
                )}
              </span>
              {r.mine && (
                <div className="flex gap-1">
                  <EditRegistrationDialog
                    tournamentId={tournamentId}
                    registrationId={r.id}
                    playerLabel={`${r.firstName} ${r.lastName}`}
                    declaredLevel={r.declaredLevel}
                    allowReassignment={r.allowReassignment}
                    buffetOptIn={r.buffetOptIn}
                    showBuffetOptIn={showBuffetOptIn}
                    trigger={
                      <Button type="button" variant="ghost" size="sm">
                        Modifica
                      </Button>
                    }
                  />
                  <ConfirmButton
                    triggerLabel="Annulla"
                    title={`Annullare l'iscrizione di ${r.firstName} ${r.lastName}?`}
                    description="Se resta l'altro posto della coppia occupato, tornerà visibile nella bacheca dei singoli in cerca di compagno."
                    confirmLabel="Annulla iscrizione"
                    onConfirm={async () => {
                      await cancelRegistrationAction(tournamentId, r.id);
                      toast.success("Iscrizione annullata.");
                      router.refresh();
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
