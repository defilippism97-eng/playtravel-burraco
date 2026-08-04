"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { unassignPairFromTableAction } from "./actions";

export function UnassignButton({
  tournamentId,
  pairId,
}: {
  tournamentId: string;
  pairId: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          try {
            await unassignPairFromTableAction(tournamentId, pairId);
            toast.success("Coppia rimossa dal tavolo.");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
          }
        })
      }
    >
      Rimuovi dal tavolo
    </Button>
  );
}
