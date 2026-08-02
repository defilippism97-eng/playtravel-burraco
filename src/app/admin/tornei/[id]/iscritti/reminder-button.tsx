"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sendReminder } from "./actions";

export function ReminderButton({ tournamentId }: { tournamentId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="secondary"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await sendReminder(tournamentId);
          toast.success(
            `Reminder inviato a ${result.sent}/${result.total} iscritti.`,
          );
        })
      }
    >
      {isPending ? "Invio…" : "Invia reminder"}
    </Button>
  );
}
