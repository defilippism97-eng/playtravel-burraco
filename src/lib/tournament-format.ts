import type { BuffetMode } from "@/generated/prisma/enums";

export const buffetModeLabel: Record<BuffetMode, string> = {
  NESSUNO: "Nessun buffet",
  OBBLIGATORIO: "Obbligatorio (compreso per tutti)",
  OPZIONALE: "Opzionale (scelto in iscrizione)",
};

export const buffetModeOptions = Object.entries(buffetModeLabel) as [
  BuffetMode,
  string,
][];
