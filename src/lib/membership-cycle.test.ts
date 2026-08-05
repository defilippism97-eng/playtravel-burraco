import { describe, expect, it } from "vitest";
import {
  membershipCycleFor,
  isDateWithinCycle,
  isInLastTwoMonthsOfCycle,
  nextCycle,
} from "./membership-cycle";
import { fromLocalDateInput, toLocalDateInput } from "./datetime";

// Le date sono sempre confrontate/costruite in calendario Europe/Rome (vedi
// lib/datetime.ts): usiamo toLocalDateInput per leggere i risultati come
// stringhe "YYYY-MM-DD" leggibili nei test, evitando falsi negativi dovuti
// al fuso orario del runner.
function d(input: string): Date {
  return fromLocalDateInput(input);
}

describe("membershipCycleFor", () => {
  it("un giorno a metà ciclo (gennaio) appartiene al ciclo iniziato il settembre precedente", () => {
    const cycle = membershipCycleFor(d("2026-01-15"));
    expect(toLocalDateInput(cycle.start)).toBe("2025-09-01");
    expect(toLocalDateInput(cycle.end)).toBe("2026-08-31");
  });

  it("1 settembre è già il primo giorno del nuovo ciclo", () => {
    const cycle = membershipCycleFor(d("2026-09-01"));
    expect(toLocalDateInput(cycle.start)).toBe("2026-09-01");
    expect(toLocalDateInput(cycle.end)).toBe("2027-08-31");
  });

  it("31 agosto è ancora l'ultimo giorno del ciclo che sta per finire", () => {
    const cycle = membershipCycleFor(d("2026-08-31"));
    expect(toLocalDateInput(cycle.start)).toBe("2025-09-01");
    expect(toLocalDateInput(cycle.end)).toBe("2026-08-31");
  });

  it("31 agosto e 1 settembre cadono in cicli diversi (viaggio a cavallo)", () => {
    const cycleBefore = membershipCycleFor(d("2026-08-31"));
    const cycleAfter = membershipCycleFor(d("2026-09-01"));
    expect(toLocalDateInput(cycleBefore.end)).toBe("2026-08-31");
    expect(toLocalDateInput(cycleAfter.start)).toBe("2026-09-01");
    expect(cycleBefore.end.getTime()).toBeLessThan(cycleAfter.start.getTime());
  });
});

describe("isDateWithinCycle", () => {
  const cycle = membershipCycleFor(d("2026-01-15")); // 2025-09-01 .. 2026-08-31

  it("include l'inizio e la fine del ciclo (estremi compresi)", () => {
    expect(isDateWithinCycle(d("2025-09-01"), cycle)).toBe(true);
    expect(isDateWithinCycle(d("2026-08-31"), cycle)).toBe(true);
  });

  it("esclude il giorno subito prima e subito dopo", () => {
    expect(isDateWithinCycle(d("2025-08-31"), cycle)).toBe(false);
    expect(isDateWithinCycle(d("2026-09-01"), cycle)).toBe(false);
  });
});

describe("isInLastTwoMonthsOfCycle — regola della tessera corta", () => {
  it("acquisto il 31 agosto (ultimo giorno del ciclo): sì, bonus", () => {
    const cycle = membershipCycleFor(d("2026-08-31"));
    expect(isInLastTwoMonthsOfCycle(d("2026-08-31"), cycle)).toBe(true);
  });

  it("acquisto il 1° settembre (primo giorno del NUOVO ciclo): no bonus — è un ciclo pieno da 12 mesi", () => {
    const cycle = membershipCycleFor(d("2026-09-01"));
    expect(isInLastTwoMonthsOfCycle(d("2026-09-01"), cycle)).toBe(false);
  });

  it("acquisto il 1° luglio (inizio degli ultimi due mesi): sì, bonus", () => {
    const cycle = membershipCycleFor(d("2026-07-01"));
    expect(isInLastTwoMonthsOfCycle(d("2026-07-01"), cycle)).toBe(true);
  });

  it("acquisto il 30 giugno (un giorno prima degli ultimi due mesi): no bonus", () => {
    const cycle = membershipCycleFor(d("2026-06-30"));
    expect(isInLastTwoMonthsOfCycle(d("2026-06-30"), cycle)).toBe(false);
  });

  it("acquisto a metà ciclo (gennaio): no bonus", () => {
    const cycle = membershipCycleFor(d("2026-01-15"));
    expect(isInLastTwoMonthsOfCycle(d("2026-01-15"), cycle)).toBe(false);
  });

  it("comprare oggi (es. gennaio) un ciclo FUTURO per un viaggio lontano: no bonus, anche se oggi capitasse in luglio/agosto di un altro ciclo", () => {
    // Oggi 2026-08-15 (ultimi due mesi del ciclo 2025-09/2026-08), ma il
    // periodo acquistato copre un viaggio nel 2028 (ciclo 2027-09/2028-08):
    // la data di acquisto NON cade dentro il ciclo acquistato, quindi
    // nessun bonus — comprare in anticipo un ciclo futuro dà comunque 12
    // mesi pieni, non c'è nulla da compensare.
    const purchaseDate = d("2026-08-15");
    const futureTripDate = d("2028-03-10");
    const futureCycle = membershipCycleFor(futureTripDate);
    expect(toLocalDateInput(futureCycle.start)).toBe("2027-09-01");
    expect(isInLastTwoMonthsOfCycle(purchaseDate, futureCycle)).toBe(false);
  });
});

describe("nextCycle", () => {
  it("il ciclo successivo inizia il giorno dopo la fine di quello corrente", () => {
    const cycle = membershipCycleFor(d("2026-01-15")); // 2025-09-01 .. 2026-08-31
    const next = nextCycle(cycle);
    expect(toLocalDateInput(next.start)).toBe("2026-09-01");
    expect(toLocalDateInput(next.end)).toBe("2027-08-31");
  });
});
