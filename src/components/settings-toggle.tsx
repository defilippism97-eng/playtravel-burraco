"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function SettingsToggle({
  id,
  initial,
  label,
  action,
  onLabel,
  offLabel,
}: {
  id: string;
  initial: boolean;
  label: string;
  action: (enabled: boolean) => Promise<void>;
  onLabel?: string;
  offLabel?: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <Switch
        id={id}
        defaultChecked={initial}
        disabled={isPending}
        onCheckedChange={(checked) =>
          startTransition(async () => {
            await action(checked);
            toast.success(checked ? (onLabel ?? "Attivato.") : (offLabel ?? "Disattivato."));
          })
        }
      />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  );
}
