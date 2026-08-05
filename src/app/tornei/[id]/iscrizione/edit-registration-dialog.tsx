"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { levelOptions } from "@/lib/level";
import type { Level } from "@/generated/prisma/enums";
import { updateRegistrationAction } from "./actions";

export function EditRegistrationDialog({
  tournamentId,
  registrationId,
  playerLabel,
  declaredLevel,
  allowReassignment,
  buffetOptIn,
  showBuffetOptIn,
  trigger,
}: {
  tournamentId: string;
  registrationId: string;
  playerLabel: string;
  declaredLevel: Level;
  allowReassignment: boolean;
  buffetOptIn: boolean;
  showBuffetOptIn: boolean;
  trigger: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Modifica iscrizione</DialogTitle>
          <DialogDescription>{playerLabel}</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          action={(formData) =>
            startTransition(async () => {
              try {
                await updateRegistrationAction(tournamentId, registrationId, formData);
                toast.success("Iscrizione aggiornata.");
                setOpen(false);
                router.refresh();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
              }
            })
          }
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="declaredLevel">Livello di gioco</Label>
            <Select name="declaredLevel" defaultValue={declaredLevel}>
              <SelectTrigger id="declaredLevel" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {levelOptions.map(([value, lbl]) => (
                  <SelectItem key={value} value={value}>
                    {lbl}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-2">
            <Checkbox
              id="allowReassignment"
              name="allowReassignment"
              defaultChecked={allowReassignment}
              className="mt-0.5"
            />
            <Label htmlFor="allowReassignment" className="font-normal">
              Disponibile a cambiare tavolo/compagno per bilanciare i livelli
            </Label>
          </div>

          {showBuffetOptIn && (
            <div className="flex items-start gap-2">
              <Checkbox
                id="buffetOptIn"
                name="buffetOptIn"
                defaultChecked={buffetOptIn}
                className="mt-0.5"
              />
              <Label htmlFor="buffetOptIn" className="font-normal">
                Partecipa al buffet
              </Label>
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvataggio…" : "Salva modifiche"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
