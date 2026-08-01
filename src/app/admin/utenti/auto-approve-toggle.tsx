"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { setAutoApprove } from "./actions";

export function AutoApproveToggle({ initial }: { initial: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <Switch
        id="auto-approve"
        defaultChecked={initial}
        disabled={isPending}
        onCheckedChange={(checked) =>
          startTransition(async () => {
            await setAutoApprove(checked);
            toast.success(
              checked
                ? "Approvazione automatica attivata."
                : "Approvazione automatica disattivata.",
            );
          })
        }
      />
      <Label htmlFor="auto-approve" className="font-normal">
        Approva automaticamente tutte le nuove registrazioni
      </Label>
    </div>
  );
}
