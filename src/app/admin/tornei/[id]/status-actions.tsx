"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setTournamentStatus } from "../actions";

export function StatusActions({
  tournamentId,
  status,
}: {
  tournamentId: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
}) {
  const [isPending, startTransition] = useTransition();

  function change(next: "DRAFT" | "PUBLISHED" | "CLOSED") {
    startTransition(async () => {
      await setTournamentStatus(tournamentId, next);
      toast.success("Stato aggiornato.");
    });
  }

  return (
    <div className="flex gap-2">
      {status !== "PUBLISHED" && (
        <Button size="sm" disabled={isPending} onClick={() => change("PUBLISHED")}>
          Pubblica
        </Button>
      )}
      {status === "PUBLISHED" && (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => change("DRAFT")}
        >
          Riporta in bozza
        </Button>
      )}
      {status !== "CLOSED" && (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => change("CLOSED")}
        >
          Chiudi torneo
        </Button>
      )}
    </div>
  );
}
