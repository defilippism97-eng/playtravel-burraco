"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RegistratiPage() {
  const [state, formAction, pending] = useActionState(registerAction, undefined);

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Crea un account</CardTitle>
          <CardDescription>
            Le nuove registrazioni richiedono l&apos;approvazione di un
            amministratore prima di poter iscriversi ai tornei.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="firstName">Nome</Label>
                <Input id="firstName" name="firstName" required autoComplete="given-name" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="lastName">Cognome</Label>
                <Input id="lastName" name="lastName" required autoComplete="family-name" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Cellulare</Label>
              <Input id="phone" name="phone" type="tel" required autoComplete="tel" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="privacyAccepted"
                name="privacyAccepted"
                required
                className="mt-0.5"
              />
              <Label htmlFor="privacyAccepted" className="font-normal">
                Ho letto e accetto l&apos;
                <Link href="/privacy" className="underline" target="_blank">
                  informativa privacy
                </Link>
                .
              </Label>
            </div>
            {state?.error && (
              <p className="text-sm text-destructive">{state.error}</p>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Creazione account…" : "Registrati"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        Hai già un account?{" "}
        <Link href="/login" className="underline">
          Accedi
        </Link>
      </p>
    </div>
  );
}
