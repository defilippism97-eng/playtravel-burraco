"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerForSeat } from "./actions";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const levelLabel: Record<string, string> = {
  AMATORE: "Amatore",
  INTERMEDIO: "Intermedio",
  PROFESSIONISTA: "Professionista",
};

type RubricaPlayer = {
  id: string;
  firstName: string;
  lastName: string;
  level: string;
};

export function SeatDialog({
  tournamentId,
  tableId,
  tableNumber,
  slot,
  players,
  triggerLabel,
}: {
  tournamentId: string;
  tableId: string;
  tableNumber: number;
  slot: number;
  players: RubricaPlayer[];
  triggerLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [playerChoice, setPlayerChoice] = useState<string>(
    players[0]?.id ?? "NEW",
  );
  const action = registerForSeat.bind(null, tournamentId, tableId, slot);
  const [state, formAction, pending] = useActionState(action, undefined);

  const isNew = playerChoice === "NEW";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Tavolo {tableNumber} · Coppia {slot}
          </DialogTitle>
          <DialogDescription>
            Scegli chi si iscrive a questo posto.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="playerId">Chi si iscrive</Label>
            <Select
              name="playerId"
              value={playerChoice}
              onValueChange={setPlayerChoice}
            >
              <SelectTrigger id="playerId" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {players.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} ({levelLabel[p.level]})
                  </SelectItem>
                ))}
                <SelectItem value="NEW">+ Nuova persona</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isNew && (
            <div className="flex flex-col gap-4 rounded-md border p-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="firstName">Nome</Label>
                  <Input id="firstName" name="firstName" required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="lastName">Cognome</Label>
                  <Input id="lastName" name="lastName" required />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Cellulare</Label>
                <Input id="phone" name="phone" type="tel" required />
              </div>
              <div className="flex items-start gap-2">
                <Checkbox
                  id="consentDeclared"
                  name="consentDeclared"
                  required
                  className="mt-0.5"
                />
                <Label htmlFor="consentDeclared" className="text-xs font-normal">
                  Dichiaro di aver informato questa persona e di essere
                  autorizzato a fornire i suoi dati, come da{" "}
                  <Link href="/privacy" className="underline" target="_blank">
                    informativa privacy
                  </Link>
                  .
                </Label>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="declaredLevel">Livello di gioco per questo torneo</Label>
            <Select name="declaredLevel" defaultValue="AMATORE">
              <SelectTrigger id="declaredLevel" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AMATORE">Amatore</SelectItem>
                <SelectItem value="INTERMEDIO">Intermedio</SelectItem>
                <SelectItem value="PROFESSIONISTA">Professionista</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-2">
            <Checkbox
              id="allowReassignment"
              name="allowReassignment"
              defaultChecked
              className="mt-0.5"
            />
            <Label htmlFor="allowReassignment" className="font-normal">
              Disponibile a essere riassegnato a un compagno diverso in caso
              di ribilanciamento dei livelli (shuffle)
            </Label>
          </div>

          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}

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
