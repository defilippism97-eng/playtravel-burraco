"use client";

import { useState } from "react";
import Link from "next/link";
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

type RubricaPlayer = {
  id: string;
  firstName: string;
  lastName: string;
  level: string;
};

export function PlayerFields({
  prefix,
  label,
  players,
  showBuffetOptIn,
}: {
  prefix: string;
  label: string;
  players: RubricaPlayer[];
  showBuffetOptIn: boolean;
}) {
  const [playerChoice, setPlayerChoice] = useState<string>(players[0]?.id ?? "NEW");
  const isNew = playerChoice === "NEW";

  return (
    <div className="flex flex-col gap-3 rounded-md border p-3">
      <p className="text-sm font-medium">{label}</p>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}_playerId`}>Chi è</Label>
        <Select
          name={`${prefix}_playerId`}
          value={playerChoice}
          onValueChange={setPlayerChoice}
        >
          <SelectTrigger id={`${prefix}_playerId`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {players.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.firstName} {p.lastName}
              </SelectItem>
            ))}
            <SelectItem value="NEW">+ Nuova persona</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isNew && (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${prefix}_firstName`}>Nome</Label>
              <Input id={`${prefix}_firstName`} name={`${prefix}_firstName`} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${prefix}_lastName`}>Cognome</Label>
              <Input id={`${prefix}_lastName`} name={`${prefix}_lastName`} required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${prefix}_phone`}>Cellulare</Label>
            <Input id={`${prefix}_phone`} name={`${prefix}_phone`} type="tel" required />
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id={`${prefix}_consentDeclared`}
              name={`${prefix}_consentDeclared`}
              required
              className="mt-0.5"
            />
            <Label htmlFor={`${prefix}_consentDeclared`} className="text-xs font-normal">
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
        <Label htmlFor={`${prefix}_declaredLevel`}>Livello di gioco</Label>
        <Select name={`${prefix}_declaredLevel`} defaultValue="BASE">
          <SelectTrigger id={`${prefix}_declaredLevel`} className="w-full">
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
          id={`${prefix}_allowReassignment`}
          name={`${prefix}_allowReassignment`}
          defaultChecked
          className="mt-0.5"
        />
        <Label htmlFor={`${prefix}_allowReassignment`} className="font-normal">
          Disponibile a essere riassegnato a un compagno diverso in caso di
          ribilanciamento dei livelli (shuffle)
        </Label>
      </div>

      {showBuffetOptIn && (
        <div className="flex items-start gap-2">
          <Checkbox
            id={`${prefix}_buffetOptIn`}
            name={`${prefix}_buffetOptIn`}
            className="mt-0.5"
          />
          <Label htmlFor={`${prefix}_buffetOptIn`} className="font-normal">
            Partecipa anche al buffet
          </Label>
        </div>
      )}
    </div>
  );
}
