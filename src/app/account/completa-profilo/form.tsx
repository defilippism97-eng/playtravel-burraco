"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeProfile } from "./actions";

function Form({
  defaultFirstName,
  defaultLastName,
  defaultPhone,
}: {
  defaultFirstName: string;
  defaultLastName: string;
  defaultPhone: string;
}) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [state, formAction, pending] = useActionState(completeProfile, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="firstName">Nome</Label>
          <Input
            id="firstName"
            name="firstName"
            required
            autoFocus
            defaultValue={defaultFirstName}
            autoComplete="given-name"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lastName">Cognome</Label>
          <Input
            id="lastName"
            name="lastName"
            required
            defaultValue={defaultLastName}
            autoComplete="family-name"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Cellulare</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          required
          defaultValue={defaultPhone}
          autoComplete="tel"
        />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Salvataggio…" : "Continua"}
      </Button>
    </form>
  );
}

export function CompletaProfiloForm(props: {
  defaultFirstName: string;
  defaultLastName: string;
  defaultPhone: string;
}) {
  return (
    <Suspense>
      <Form {...props} />
    </Suspense>
  );
}
