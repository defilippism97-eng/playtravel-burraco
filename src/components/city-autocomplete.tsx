"use client";

import { useEffect, useRef, useState } from "react";
import { APIProvider, useApiIsLoaded } from "@vis.gl/react-google-maps";
import { Input } from "@/components/ui/input";

// Stessa integrazione Google Places già usata per le sedi
// (address-map-picker.tsx), qui senza mappa: serve solo a scegliere una
// città da una lista invece di un campo libero.
function AutocompleteCityInput({
  id,
  name,
  defaultValue,
  required,
}: {
  id?: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue ?? "");
  const apiIsLoaded = useApiIsLoaded();

  useEffect(() => {
    if (!apiIsLoaded || !inputRef.current) return;
    if (!window.google?.maps?.places) return;

    const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
      types: ["(cities)"],
      fields: ["formatted_address", "name"],
    });
    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      const description = place.formatted_address ?? place.name ?? inputRef.current?.value ?? "";
      setValue(description);
    });
    return () => listener.remove();
  }, [apiIsLoaded]);

  return (
    <Input
      ref={inputRef}
      id={id}
      name={name}
      required={required}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Cerca la città…"
    />
  );
}

export function CityAutocomplete({
  id,
  name,
  defaultValue,
  required,
}: {
  id?: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <Input
        id={id}
        name={name}
        required={required}
        defaultValue={defaultValue}
        placeholder="Città e stato di nascita"
      />
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <AutocompleteCityInput id={id} name={name} defaultValue={defaultValue} required={required} />
    </APIProvider>
  );
}
