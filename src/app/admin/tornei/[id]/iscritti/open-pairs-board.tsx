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
import { adminMergePairsAction, adminCancelPairAction } from "./actions";

type OpenPair = {
  id: string;
  player: { firstName: string; lastName: string; level: string };
};

export function OpenPairsBoard({
  tournamentId,
  openPairs,
}: {
  tournamentId: string;
  openPairs: OpenPair[];
}) {
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState<Record<string, string>>({});

  if (openPairs.length === 0) {
    return <p className="text-sm text-muted-foreground">Nessun singolo in attesa.</p>;
  }

  function merge(fromPairId: string) {
    const toPairId = target[fromPairId];
    if (!toPairId) {
      toast.error("Scegli con chi abbinarlo.");
      return;
    }
    startTransition(async () => {
      try {
        await adminMergePairsAction(tournamentId, fromPairId, toPairId);
        toast.success("Coppia formata.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  function cancel(pairId: string) {
    startTransition(async () => {
      try {
        await adminCancelPairAction(tournamentId, pairId);
        toast.success("Iscrizione annullata.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  return (
    <div className="flex flex-col divide-y rounded-md border">
      {openPairs.map((pair) => (
        <div key={pair.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
          <span>
            {pair.player.firstName} {pair.player.lastName}{" "}
            <span className="text-muted-foreground">
              ({levelLabel[pair.player.level as keyof typeof levelLabel]})
            </span>
          </span>
          <div className="flex items-center gap-2">
            <Select
              value={target[pair.id] ?? ""}
              onValueChange={(v) => setTarget((t) => ({ ...t, [pair.id]: v }))}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Abbina con…" />
              </SelectTrigger>
              <SelectContent>
                {openPairs
                  .filter((p) => p.id !== pair.id)
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.player.firstName} {p.player.lastName}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button size="sm" disabled={isPending} onClick={() => merge(pair.id)}>
              Abbina
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={isPending}
              onClick={() => cancel(pair.id)}
            >
              Annulla
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
