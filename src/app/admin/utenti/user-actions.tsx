"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { approveUser, rejectUser, deleteUser } from "./actions";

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

export function DeleteUserButton({ userId }: { userId: string }) {
  const router = useRouter();

  return (
    <ConfirmButton
      triggerLabel="Elimina"
      triggerVariant="ghost"
      triggerSize="sm"
      title="Eliminare questo utente?"
      description="L'account e il suo accesso al sito vengono rimossi. Non è possibile se l'utente ha prenotazioni, iscrizioni o persone anagrafate collegate."
      confirmLabel="Elimina utente"
      onConfirm={async () => {
        await deleteUser(userId);
        toast.success("Utente eliminato.");
        router.refresh();
      }}
    />
  );
}
