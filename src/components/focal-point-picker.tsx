"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { focalObjectPosition } from "@/lib/focal-position";

export function FocalPointPicker({
  url,
  focalX,
  focalY,
  alt,
  onChange,
}: {
  url: string;
  focalX: number;
  focalY: number;
  alt: string;
  onChange: (x: number, y: number) => Promise<void>;
}) {
  const [point, setPoint] = useState({ x: focalX, y: focalY });
  const [isPending, startTransition] = useTransition();

  function handlePick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    setPoint({ x, y });
    startTransition(async () => {
      try {
        await onChange(x, y);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Errore imprevisto.",
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="relative aspect-3/4 w-full max-w-[180px] cursor-crosshair touch-none overflow-hidden rounded-md border select-none"
        onClick={handlePick}
      >
        <Image
          src={url}
          alt={alt}
          fill
          sizes="180px"
          style={{
            objectFit: "cover",
            objectPosition: focalObjectPosition({
              focalX: point.x,
              focalY: point.y,
            }),
          }}
        />
        <div
          className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-red shadow"
          style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {isPending
          ? "Salvataggio…"
          : "Tocca il punto da mantenere sempre visibile nei ritagli."}
      </p>
    </div>
  );
}
