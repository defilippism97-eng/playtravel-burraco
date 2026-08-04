"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tripTypeOptions } from "@/lib/trip-type";

export function VacanzeFilters() {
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
    <Select
      value={searchParams.get("tipo") ?? "TUTTE"}
      onValueChange={(v) => setParam("tipo", v)}
    >
      <SelectTrigger className="w-[260px]">
        <SelectValue placeholder="Tipologia" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="TUTTE">Tutte le tipologie</SelectItem>
        {tripTypeOptions.map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
