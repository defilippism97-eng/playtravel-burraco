import type { TournamentTeamFormat, BuffetMode } from "@/generated/prisma/enums";

export const teamFormatLabel: Record<TournamentTeamFormat, string> = {
  COPPIE: "Coppie",
  SINGOLI: "Singoli",
  SQUADRE: "Squadre",
};

export const teamFormatOptions = Object.entries(teamFormatLabel) as [
  TournamentTeamFormat,
  string,
][];

export const buffetModeLabel: Record<BuffetMode, string> = {
  NESSUNO: "Nessun buffet",
  OBBLIGATORIO: "Obbligatorio (compreso per tutti)",
  OPZIONALE: "Opzionale (scelto in iscrizione)",
};

export const buffetModeOptions = Object.entries(buffetModeLabel) as [
  BuffetMode,
  string,
][];
