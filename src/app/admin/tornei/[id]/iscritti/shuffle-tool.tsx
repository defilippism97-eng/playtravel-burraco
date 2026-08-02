"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { previewShuffle, confirmShuffle } from "./actions";
import type { ShuffleProposal } from "@/lib/shuffle";

const levelLabel: Record<string, string> = {
  AMATORE: "Amatore",
  INTERMEDIO: "Intermedio",
  PROFESSIONISTA: "Professionista",
};

export function ShuffleTool({ tournamentId }: { tournamentId: string }) {
  const [proposal, setProposal] = useState<ShuffleProposal | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    startTransition(async () => {
      const result = await previewShuffle(tournamentId);
      setProposal(result);
    });
  }

  function confirm() {
    if (!proposal) return;
    startTransition(async () => {
      await confirmShuffle(
        tournamentId,
        proposal.groups.map((g) => ({
          tableId: g.tableId,
          slot: g.slot,
          registrationIds: g.registrationIds,
        })),
      );
      toast.success("Shuffle applicato.");
      setProposal(null);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Shuffle (ribilanciamento per livello)</CardTitle>
        <CardDescription>
          Ricalcola le coppie ai tavoli in base al livello dichiarato,
          escludendo le coppie che hanno chiesto di non essere separate.
          Genera una proposta e confermala per applicarla.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!proposal && (
          <Button onClick={generate} disabled={isPending} className="self-start">
            {isPending ? "Calcolo…" : "Genera proposta"}
          </Button>
        )}

        {proposal && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{proposal.locked.length} coppie bloccate (invariate)</Badge>
              <Badge>{proposal.groups.length} coppie ricalcolate</Badge>
              {proposal.unplaced.length > 0 && (
                <Badge variant="destructive">
                  {proposal.unplaced.length} da piazzare manualmente
                </Badge>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {proposal.groups.map((g, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border p-2 text-sm"
                >
                  <span>
                    Tavolo {g.tableNumber} · Coppia {g.slot}
                  </span>
                  <span className="text-muted-foreground">
                    {g.players
                      .map((p) => `${p.name} (${levelLabel[p.level]})`)
                      .join(" + ")}
                  </span>
                </div>
              ))}
            </div>

            {proposal.unplaced.length > 0 && (
              <div className="rounded-md border border-destructive/50 p-2 text-sm">
                <p className="font-medium">Da piazzare manualmente:</p>
                {proposal.unplaced.map((p) => (
                  <p key={p.registrationId} className="text-muted-foreground">
                    {p.name} ({levelLabel[p.level]})
                  </p>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={confirm} disabled={isPending}>
                {isPending ? "Applico…" : "Conferma e applica"}
              </Button>
              <Button
                variant="outline"
                disabled={isPending}
                onClick={() => setProposal(null)}
              >
                Annulla
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
