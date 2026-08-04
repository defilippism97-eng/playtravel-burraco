"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeProfile } from "./actions";

function CompletaProfiloForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [state, formAction, pending] = useActionState(completeProfile, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Cellulare</Label>
        <Input id="phone" name="phone" type="tel" required autoFocus />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Salvataggio…" : "Continua"}
      </Button>
    </form>
  );
}

export default function CompletaProfiloPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-2xl font-semibold">Completa il tuo profilo</h1>
        <p className="text-muted-foreground">
          Per iscriverti a un torneo o a un viaggio ci serve il tuo numero di
          cellulare, per poterti contattare in caso di necessità.
        </p>
      </div>
      <Suspense>
        <CompletaProfiloForm />
      </Suspense>
    </div>
  );
}
