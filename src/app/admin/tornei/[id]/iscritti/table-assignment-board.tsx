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
import { assignPairToTableAction } from "./actions";

type UnplacedPair = {
  id: string;
  fantasyName: string | null;
  players: { firstName: string; lastName: string; level: string }[];
};

type FreeSlot = { tableId: string; tableNumber: number; tableSlot: number };

export function TableAssignmentBoard({
  tournamentId,
  unplacedPairs,
  freeSlots,
}: {
  tournamentId: string;
  unplacedPairs: UnplacedPair[];
  freeSlots: FreeSlot[];
}) {
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState<Record<string, string>>({});

  if (unplacedPairs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nessuna coppia completa in attesa di tavolo.
      </p>
    );
  }

  function assign(pairId: string) {
    const key = target[pairId];
    if (!key) {
      toast.error("Scegli un tavolo.");
      return;
    }
    const [tableId, tableSlot] = key.split(":");
    startTransition(async () => {
      try {
        await assignPairToTableAction(tournamentId, pairId, tableId, Number(tableSlot));
        toast.success("Coppia assegnata al tavolo.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
      }
    });
  }

  return (
    <div className="flex flex-col divide-y rounded-md border">
      {unplacedPairs.map((pair) => (
        <div key={pair.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
          <div>
            <span>
              {pair.players
                .map((p) => `${p.firstName} ${p.lastName} (${levelLabel[p.level as keyof typeof levelLabel]})`)
                .join(" + ")}
            </span>
            {pair.fantasyName && (
              <span className="ml-1 text-muted-foreground">— &quot;{pair.fantasyName}&quot;</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={target[pair.id] ?? ""}
              onValueChange={(v) => setTarget((t) => ({ ...t, [pair.id]: v }))}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Scegli tavolo…" />
              </SelectTrigger>
              <SelectContent>
                {freeSlots.map((fs) => (
                  <SelectItem key={`${fs.tableId}:${fs.tableSlot}`} value={`${fs.tableId}:${fs.tableSlot}`}>
                    Tavolo {fs.tableNumber} · Coppia {fs.tableSlot}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" disabled={isPending} onClick={() => assign(pair.id)}>
              Assegna
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
