import { fromLocalDateInput, TOURNAMENT_TIME_ZONE } from "@/lib/datetime";

// Pura logica di calendario, senza dipendenze da Prisma/DB: separata da
// membership.ts apposta per poterla testare in isolamento (vedi
// membership-cycle.test.ts) senza bisogno di una connessione al database.

export const MEMBERSHIP_FEE_CENTS = 1000; // 10€

export type MembershipCycle = { start: Date; end: Date };

function romeDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TOURNAMENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

function romeDateInputString(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Un ciclo di tesseramento va dal 1° settembre al 31 agosto (compreso)
// dell'anno successivo, in base al calendario Europe/Rome — non a UTC, per
// restare coerenti con come l'app tratta tutte le altre date (vedi
// lib/datetime.ts) ed evitare scarti di un giorno intorno alla mezzanotte.
export function membershipCycleFor(date: Date): MembershipCycle {
  const { year, month } = romeDateParts(date);
  const startYear = month >= 9 ? year : year - 1;
  const start = fromLocalDateInput(romeDateInputString(startYear, 9, 1));
  // Fine ciclo = un istante prima dell'inizio del ciclo successivo (31
  // agosto 23:59:59.999 Europe/Rome), evita di ricalcolare i giorni del mese.
  const nextStart = fromLocalDateInput(romeDateInputString(startYear + 1, 9, 1));
  const end = new Date(nextStart.getTime() - 1);
  return { start, end };
}

export function isDateWithinCycle(date: Date, cycle: MembershipCycle): boolean {
  return date.getTime() >= cycle.start.getTime() && date.getTime() <= cycle.end.getTime();
}

// "Ultimi due mesi del ciclo" = luglio o agosto (calendario Rome)
// dell'anno finale del ciclo, e SOLO se la data cade dentro quel ciclo
// (comprare in anticipo un ciclo futuro non è mai una "tessera corta").
export function isInLastTwoMonthsOfCycle(date: Date, cycle: MembershipCycle): boolean {
  if (!isDateWithinCycle(date, cycle)) return false;
  const { month } = romeDateParts(date);
  return month === 7 || month === 8;
}

export function nextCycle(cycle: MembershipCycle): MembershipCycle {
  // Un giorno dentro il ciclo successivo (il primo settembre stesso basta,
  // membershipCycleFor lo classifica correttamente come inizio del nuovo ciclo).
  const dayAfterEnd = new Date(cycle.end.getTime() + 1);
  return membershipCycleFor(dayAfterEnd);
}
