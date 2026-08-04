import type { Level } from "@/generated/prisma/enums";

export const levelLabel: Record<Level, string> = {
  BASE: "Base",
  MEDIO: "Medio",
  AVANZATO: "Avanzato",
};

export const levelOptions = Object.entries(levelLabel) as [Level, string][];
