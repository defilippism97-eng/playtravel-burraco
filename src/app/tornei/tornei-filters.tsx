"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { venueOptions, timeSlotOptions } from "@/lib/tournament-venue";

export function TorneiFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "TUTTE") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Select
        value={searchParams.get("sede") ?? "TUTTE"}
        onValueChange={(v) => setParam("sede", v)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Sede" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TUTTE">Tutte le sedi</SelectItem>
          {venueOptions.map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("fascia") ?? "TUTTE"}
        onValueChange={(v) => setParam("fascia", v)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Fascia oraria" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="TUTTE">Tutte le fasce orarie</SelectItem>
          {timeSlotOptions.map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
