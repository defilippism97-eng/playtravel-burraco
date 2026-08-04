"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { setVenueArchived } from "../actions";

export function ArchiveVenueButton({
  venueId,
  archived,
}: {
  venueId: string;
  archived: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="self-start"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await setVenueArchived(venueId, !archived);
          toast.success(archived ? "Sede riattivata." : "Sede archiviata.");
          router.refresh();
        })
      }
    >
      {archived ? "Riattiva sede" : "Archivia sede"}
    </Button>
  );
}
