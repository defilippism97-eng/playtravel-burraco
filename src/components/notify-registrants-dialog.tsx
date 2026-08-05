"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export type NotifyTemplate = { label: string; text: string };

export function NotifyRegistrantsDialog({
  eventId,
  emailCount,
  totalPeople,
  reachableWithoutEmail,
  defaultSubject,
  templates,
  notifyAction,
}: {
  eventId: string;
  emailCount: number;
  totalPeople: number;
  reachableWithoutEmail: number;
  defaultSubject: string;
  templates: NotifyTemplate[];
  // Mai bindare la server action lato server component chiamante — vedi
  // nota su closures/encryption delle server action in Next.js: il
  // binding avviene qui, con un id passato come valore semplice.
  notifyAction: (
    eventId: string,
    subject: string,
    message: string,
  ) => Promise<{ sent: number }>;
}) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState(templates[0]?.text ?? "");
  const [isPending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" disabled={emailCount === 0}>
          Notifica iscritti
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Notifica gli iscritti</DialogTitle>
          <DialogDescription>
            L&apos;email raggiungerà {emailCount}{" "}
            {emailCount === 1 ? "indirizzo" : "indirizzi"}.
            {reachableWithoutEmail > 0 && (
              <>
                {" "}
                {reachableWithoutEmail} persone su {totalPeople} sono state
                aggiunte da qualcun altro e non hanno un contatto email
                diretto: avvisale per telefono (numeri nell&apos;elenco
                contatti).
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {templates.length > 1 && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="template">Motivo</Label>
              <Select
                onValueChange={(value) => {
                  const t = templates.find((tpl) => tpl.label === value);
                  if (t) setMessage(t.text);
                }}
                defaultValue={templates[0]?.label}
              >
                <SelectTrigger id="template" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t) => (
                    <SelectItem key={t.label} value={t.label}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="notify-subject">Oggetto</Label>
            <Input
              id="notify-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notify-message">Messaggio</Label>
            <Textarea
              id="notify-message"
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            disabled={isPending || !message.trim()}
            onClick={() =>
              startTransition(async () => {
                try {
                  const result = await notifyAction(eventId, subject, message);
                  toast.success(`Notifica inviata a ${result.sent} indirizzi.`);
                  setOpen(false);
                } catch (error) {
                  toast.error(
                    error instanceof Error ? error.message : "Errore imprevisto.",
                  );
                }
              })
            }
          >
            {isPending ? "Invio…" : `Invia a ${emailCount} indirizzi`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
