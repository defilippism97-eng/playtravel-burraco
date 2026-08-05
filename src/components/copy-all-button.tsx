"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyAllButton({
  values,
  label,
}: {
  values: string[];
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={values.length === 0}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(values.join("\n"));
          setCopied(true);
          toast.success(`${values.length} numeri copiati.`);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          toast.error("Impossibile copiare: usa la selezione manuale.");
        }
      }}
    >
      {copied ? "Copiati!" : label}
    </Button>
  );
}
