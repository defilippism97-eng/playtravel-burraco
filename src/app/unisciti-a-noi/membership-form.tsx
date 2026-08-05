"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CityAutocomplete } from "@/components/city-autocomplete";
import { submitMembershipApplication } from "./actions";

const STEPS = ["Dati anagrafici", "Consenso", "Pagamento"] as const;

export function MembershipForm({
  iban,
  beneficiario,
  causaleNote,
  documents,
}: {
  iban: string;
  beneficiario: string;
  causaleNote: string;
  documents: { label: string; url: string }[];
}) {
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  function next() {
    const form = document.getElementById(
      "membership-form",
    ) as HTMLFormElement | null;
    if (form) {
      const stepFields = form.querySelectorAll<HTMLInputElement>(
        `[data-step="${step}"] [required]`,
      );
      for (const el of Array.from(stepFields)) {
        if (!el.reportValidity()) return;
      }
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  if (submitted) {
    return (
      <div className="rounded-md border border-brand-green/30 bg-brand-green/10 px-4 py-6 text-center">
        <p className="font-medium text-brand-green">Domanda inviata!</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Ti contatteremo per confermare il tesseramento.
        </p>
      </div>
    );
  }

  return (
    <form
      id="membership-form"
      className="flex flex-col gap-5"
      action={(formData) =>
        startTransition(async () => {
          try {
            await submitMembershipApplication(formData);
            setSubmitted(true);
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <div className="flex gap-2 text-xs">
        {STEPS.map((label, i) => (
          <span
            key={label}
            className={`flex-1 rounded-full border-b-2 pb-1 text-center ${
              i === step
                ? "border-brand-red font-medium text-foreground"
                : "border-border text-muted-foreground"
            }`}
          >
            {i + 1}. {label}
          </span>
        ))}
      </div>

      <div data-step={0} className={step === 0 ? "flex flex-col gap-4" : "hidden"}>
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
            <Label htmlFor="birthPlace">Luogo di nascita</Label>
            <CityAutocomplete id="birthPlace" name="birthPlace" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="birthDate">Data di nascita</Label>
            <Input id="birthDate" name="birthDate" type="date" required />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="residenceAddress">Indirizzo di residenza</Label>
          <Input id="residenceAddress" name="residenceAddress" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="residenceCity">Città di residenza</Label>
            <Input id="residenceCity" name="residenceCity" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="postalCode">CAP</Label>
            <Input id="postalCode" name="postalCode" required />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Telefono</Label>
            <Input id="phone" name="phone" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fiscalCode">Codice fiscale</Label>
          <Input
            id="fiscalCode"
            name="fiscalCode"
            required
            maxLength={16}
            className="uppercase"
          />
        </div>
        <Button type="button" onClick={next} className="self-end">
          Avanti
        </Button>
      </div>

      <div data-step={1} className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
        <div className="flex items-start gap-2">
          <Checkbox
            id="statuteAccepted"
            name="statuteAccepted"
            required
            className="mt-0.5"
          />
          <Label htmlFor="statuteAccepted" className="font-normal">
            Dichiaro di conoscere e accettare
            {documents.length > 0 ? (
              <>
                {" "}
                {documents.map((doc, i) => (
                  <span key={doc.url}>
                    {i > 0 && (i === documents.length - 1 ? " e " : ", ")}
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      {doc.label}
                    </a>
                  </span>
                ))}
              </>
            ) : (
              " lo statuto e i regolamenti dell'associazione e dell'ente di promozione sportiva O.P.E.S."
            )}
            .
          </Label>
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
        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={back}>
            Indietro
          </Button>
          <Button type="button" onClick={next}>
            Avanti
          </Button>
        </div>
      </div>

      <div data-step={2} className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
        {iban ? (
          <div className="flex flex-col gap-2 rounded-md border p-4 text-sm">
            <p>La quota associativa si versa tramite bonifico bancario:</p>
            {beneficiario && (
              <p>
                <strong>Intestatario:</strong> {beneficiario}
              </p>
            )}
            <p>
              <strong>IBAN:</strong> {iban}
            </p>
            {causaleNote && (
              <p>
                <strong>Causale:</strong> {causaleNote}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Ti contatteremo con i dati per il versamento della quota.
          </p>
        )}
        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={back}>
            Indietro
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Invio…" : "Invia domanda"}
          </Button>
        </div>
      </div>
    </form>
  );
}
