"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createPlayer } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { levelOptions } from "@/lib/level";

export function AddPlayerForm() {
  const [state, formAction, pending] = useActionState(createPlayer, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Cellulare</Label>
          <Input id="phone" name="phone" type="tel" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="level">Livello di gioco</Label>
          <Select name="level" required defaultValue="BASE">
            <SelectTrigger id="level" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {levelOptions.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <Checkbox
          id="consentDeclared"
          name="consentDeclared"
          required
          className="mt-0.5"
        />
        <Label htmlFor="consentDeclared" className="font-normal">
          Dichiaro di aver informato questa persona e di essere autorizzato a
          fornire i suoi dati, come da{" "}
          <Link href="/privacy" className="underline" target="_blank">
            informativa privacy
          </Link>
          .
        </Label>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Salvataggio…" : "Aggiungi persona"}
      </Button>
    </form>
  );
}
