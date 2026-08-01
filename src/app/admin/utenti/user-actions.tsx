"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { approveUser, rejectUser } from "./actions";

export function PendingUserActions({ userId }: { userId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await approveUser(userId);
            toast.success("Utente approvato.");
          })
        }
      >
        Approva
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await rejectUser(userId);
            toast.info("Richiesta rifiutata.");
          })
        }
      >
        Rifiuta
      </Button>
    </div>
  );
}
