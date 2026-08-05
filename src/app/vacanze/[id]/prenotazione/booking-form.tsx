"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roomTypeOptions } from "@/lib/trip-type";
import { formatEuro } from "@/lib/currency";
import { isRedirectError } from "@/lib/is-redirect-error";
import { createTripBooking } from "./actions";

function countGuests(guestNames: string) {
  return guestNames
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean).length;
}

export function BookingForm({
  tripId,
  priceCents,
  needsMembership,
  membershipFeeCents,
  referente,
  iban,
  beneficiario,
  causaleNote,
}: {
  tripId: string;
  priceCents: number | null;
  needsMembership: boolean;
  membershipFeeCents: number;
  referente: { firstName: string; lastName: string; phone: string };
  iban: string;
  beneficiario: string;
  causaleNote: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [guestNames, setGuestNames] = useState("");

  const partySize = 1 + countGuests(guestNames);
  const membershipCents = needsMembership ? membershipFeeCents : 0;
  const totalCents = useMemo(() => {
    if (priceCents == null) return membershipCents;
    return priceCents * partySize + membershipCents;
  }, [priceCents, partySize, membershipCents]);

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await createTripBooking(tripId, formData);
          } catch (error) {
            if (isRedirectError(error)) throw error;
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <div className="flex flex-col gap-1 rounded-md border p-3 text-sm">
        <p className="font-medium">Referente della camera</p>
        <p className="text-muted-foreground">
          {referente.firstName} {referente.lastName} · {referente.phone}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="roomType">Tipo di camera</Label>
        <Select name="roomType" required>
          <SelectTrigger id="roomType" className="w-full">
            <SelectValue placeholder="Scegli il tipo di camera" />
          </SelectTrigger>
          <SelectContent>
            {roomTypeOptions.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="guestNames">
          Accompagnatori (facoltativo, un nome per riga)
        </Label>
        <Textarea
          id="guestNames"
          name="guestNames"
          placeholder={"Es.\nMaria Rossi\nGiulio Bianchi"}
          value={guestNames}
          onChange={(e) => setGuestNames(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="specialRequests">
          Richieste speciali (facoltativo)
        </Label>
        <Textarea
          id="specialRequests"
          name="specialRequests"
          placeholder="Es. accessibilità, intolleranze alimentari, animali al seguito…"
        />
      </div>

      <div className="flex flex-col gap-2 rounded-md border p-4 text-sm">
        <p className="font-medium">Totale da pagare</p>
        {priceCents != null && (
          <p className="flex justify-between text-muted-foreground">
            <span>
              Quota viaggio: {formatEuro(priceCents)} × {partySize}{" "}
              {partySize === 1 ? "persona" : "persone"}
            </span>
            <span>{formatEuro(priceCents * partySize)}</span>
          </p>
        )}
        {needsMembership && (
          <p className="flex justify-between text-muted-foreground">
            <span>
              Tesseramento associativo (obbligo assicurativo, non risulti
              coperto per la data del viaggio)
            </span>
            <span>{formatEuro(membershipFeeCents)}</span>
          </p>
        )}
        <p className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Totale</span>
          <span>{formatEuro(totalCents)}</span>
        </p>
        {iban ? (
          <div className="mt-1 flex flex-col gap-1 text-xs text-muted-foreground">
            <p>Da versare tramite bonifico bancario:</p>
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
          <p className="text-xs text-muted-foreground">
            Ti contatteremo con i dati per il versamento.
          </p>
        )}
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

      <Button type="submit" disabled={isPending}>
        {isPending ? "Invio…" : "Invia richiesta di prenotazione"}
      </Button>
    </form>
  );
}
