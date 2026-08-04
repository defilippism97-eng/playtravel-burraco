"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { levelLabel } from "@/lib/level";
import { proposePairingAction, acceptProposalAction, declineProposalAction } from "./actions";

type OpenPair = {
  id: string;
  player: { firstName: string; lastName: string; level: string };
  alreadyProposed: boolean;
};

type ReceivedProposal = {
  id: string;
  fromPlayer: { firstName: string; lastName: string; level: string };
};

export function SinglesBoard({
  tournamentId,
  myOpenPairs,
  otherOpenPairs,
  receivedProposals,
}: {
  tournamentId: string;
  myOpenPairs: { id: string; player: { firstName: string; lastName: string } }[];
  otherOpenPairs: OpenPair[];
  receivedProposals: ReceivedProposal[];
}) {
  const [isPending, startTransition] = useTransition();
  const [fromPairId, setFromPairId] = useState(myOpenPairs[0]?.id ?? "");

  function propose(toPairId: string) {
    if (!fromPairId) {
      toast.error("Devi prima iscrivere qualcuno da solo per poter proporre un abbinamento.");
      return;
    }
    startTransition(async () => {
      try {
        await proposePairingAction(tournamentId, fromPairId, toPairId);
        toast.success("Proposta inviata.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  function accept(proposalId: string) {
    startTransition(async () => {
      try {
        await acceptProposalAction(tournamentId, proposalId);
        toast.success("Coppia formata!");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  function decline(proposalId: string) {
    startTransition(async () => {
      try {
        await declineProposalAction(tournamentId, proposalId);
        toast.success("Proposta rifiutata.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {receivedProposals.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Richieste di abbinamento ricevute</p>
          <div className="flex flex-col divide-y rounded-md border">
            {receivedProposals.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
                <span>
                  {p.fromPlayer.firstName} {p.fromPlayer.lastName}{" "}
                  <span className="text-muted-foreground">
                    ({levelLabel[p.fromPlayer.level as keyof typeof levelLabel]})
                  </span>
                </span>
                <div className="flex gap-2">
                  <Button size="sm" disabled={isPending} onClick={() => accept(p.id)}>
                    Accetta
                  </Button>
                  <Button size="sm" variant="outline" disabled={isPending} onClick={() => decline(p.id)}>
                    Rifiuta
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {myOpenPairs.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm">Proponi come:</p>
          <Select value={fromPairId} onValueChange={setFromPairId}>
            <SelectTrigger className="w-[240px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {myOpenPairs.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.player.firstName} {p.player.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {otherOpenPairs.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nessun altro singolo in attesa al momento.
        </p>
      ) : (
        <div className="flex flex-col divide-y rounded-md border">
          {otherOpenPairs.map((pair) => (
            <div key={pair.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
              <span>
                {pair.player.firstName} {pair.player.lastName}{" "}
                <span className="text-muted-foreground">
                  ({levelLabel[pair.player.level as keyof typeof levelLabel]})
                </span>
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={isPending || myOpenPairs.length === 0 || pair.alreadyProposed}
                onClick={() => propose(pair.id)}
              >
                {pair.alreadyProposed ? "Proposta inviata" : "Proponi abbinamento"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
