"use client";

import { useState } from "react";
import { XIcon } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export function Lightbox({
  src,
  alt,
  children,
}: {
  src: string;
  alt: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full cursor-zoom-in text-left"
        aria-label={`Ingrandisci: ${alt}`}
      >
        {children}
      </button>
      <DialogContent
        showCloseButton={false}
        className="flex max-w-[95vw] items-center justify-center border-none bg-transparent p-0 shadow-none ring-0 sm:max-w-[95vw]"
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        {/* Immagine alla sua risoluzione naturale, mai ingrandita oltre —
            per questo <img> semplice invece di next/image, che forza
            dimensioni esplicite. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-auto max-h-[90vh] w-auto max-w-[95vw] rounded-lg object-contain shadow-2xl"
        />
        <DialogClose className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
          <XIcon className="size-5" />
          <span className="sr-only">Chiudi</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
