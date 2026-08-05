"use client";

import { useEffect, useRef, useState } from "react";
import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";
import { Input } from "@/components/ui/input";

const DEFAULT_CENTER = { lat: 41.85, lng: 12.75 }; // Castelli Romani, area di riferimento

function AutocompleteInput({
  onPlaceSelected,
}: {
  onPlaceSelected: (address: string, lat: number, lng: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const map = useMap();

  useEffect(() => {
    if (!inputRef.current || !map) return;
    if (!window.google?.maps?.places) return;

    const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
      fields: ["formatted_address", "geometry", "name"],
      componentRestrictions: { country: "it" },
    });
    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      const location = place.geometry?.location;
      if (!location) return;
      const address = place.formatted_address ?? inputRef.current?.value ?? "";
      onPlaceSelected(address, location.lat(), location.lng());
      map.panTo({ lat: location.lat(), lng: location.lng() });
      map.setZoom(16);
    });
    return () => listener.remove();
  }, [map, onPlaceSelected]);

  return (
    <Input
      ref={inputRef}
      placeholder="Cerca l'indirizzo…"
      className="bg-background"
    />
  );
}

export function AddressMapPicker({
  addressInputName,
  latInputName,
  lngInputName,
  defaultAddress,
  defaultLat,
  defaultLng,
  required = true,
}: {
  addressInputName: string;
  latInputName: string;
  lngInputName: string;
  defaultAddress?: string;
  defaultLat?: number | null;
  defaultLng?: number | null;
  required?: boolean;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [address, setAddress] = useState(defaultAddress ?? "");
  const [position, setPosition] = useState(
    defaultLat != null && defaultLng != null
      ? { lat: defaultLat, lng: defaultLng }
      : DEFAULT_CENTER,
  );

  if (!apiKey) {
    return (
      <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
        Ricerca su mappa non disponibile (chiave Google Maps non configurata).
        Inserisci l&apos;indirizzo manualmente qui sotto.
        <Input
          name={addressInputName}
          defaultValue={defaultAddress}
          placeholder="Via Roma 1, Frascati"
          required={required}
          className="mt-2"
        />
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="flex flex-col gap-2">
        <AutocompleteInput
          onPlaceSelected={(addr, lat, lng) => {
            setAddress(addr);
            setPosition({ lat, lng });
          }}
        />
        <input type="hidden" name={addressInputName} value={address} />
        <input type="hidden" name={latInputName} value={position.lat} />
        <input type="hidden" name={lngInputName} value={position.lng} />
        <div className="h-56 w-full overflow-hidden rounded-md border">
          <Map
            defaultCenter={position}
            center={position}
            defaultZoom={13}
            gestureHandling="greedy"
            disableDefaultUI={false}
            onClick={(e) => {
              if (!e.detail.latLng) return;
              setPosition(e.detail.latLng);
            }}
          >
            <Marker
              position={position}
              draggable
              onDragEnd={(e) => {
                const lat = e.latLng?.lat();
                const lng = e.latLng?.lng();
                if (lat != null && lng != null) setPosition({ lat, lng });
              }}
            />
          </Map>
        </div>
        <p className="text-xs text-muted-foreground">
          Cerca l&apos;indirizzo o trascina il pin per affinare la posizione.
        </p>
        {address && <p className="text-sm">{address}</p>}
      </div>
    </APIProvider>
  );
}
