"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlayerFields } from "./player-fields";
import { registerPairAction } from "./actions";

type RubricaPlayer = {
  id: string;
  firstName: string;
  lastName: string;
  level: string;
};

export function RegistrationDialog({
  tournamentId,
  players,
  showBuffetOptIn,
}: {
  tournamentId: string;
  players: RubricaPlayer[];
  showBuffetOptIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [seekingPartner, setSeekingPartner] = useState(false);
  const action = registerPairAction.bind(null, tournamentId);
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Iscrivi una coppia</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Iscrivi una coppia</DialogTitle>
          <DialogDescription>
            Non scegli il tavolo: l&apos;abbinamento ai tavoli spetta
            all&apos;organizzazione.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4">
          <PlayerFields
            prefix="player1"
            label="Primo giocatore"
            players={players}
            showBuffetOptIn={showBuffetOptIn}
          />

          <div className="flex items-start gap-2">
            <Checkbox
              id="seekingPartner"
              name="seekingPartner"
              checked={seekingPartner}
              onCheckedChange={(v) => setSeekingPartner(v === true)}
              className="mt-0.5"
            />
            <Label htmlFor="seekingPartner" className="font-normal">
              Cerco un compagno — iscrivo questa persona da sola, la
              completerò più avanti dalla bacheca dei singoli
            </Label>
          </div>

          {!seekingPartner && (
            <PlayerFields
              prefix="player2"
              label="Compagno/a"
              players={players}
              showBuffetOptIn={showBuffetOptIn}
            />
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="fantasyName">Nome di fantasia (facoltativo)</Label>
            <Input id="fantasyName" name="fantasyName" placeholder="Es. I Fenomeni" />
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Iscrizione…" : "Conferma iscrizione"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
