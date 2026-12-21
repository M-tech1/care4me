"use client";
import { useState, useCallback, useRef } from "react";
import {
  loadFacilitiesNear,
  locationQuality,
  rankByDistance,
  NEARBY_RADIUS_KM,
  STATE_CAPITALS,
  type LocationQuality,
} from "@/lib/facilities/geo";
import type { NearbyFacility } from "@/lib/facilities/types";

export type GeoStatus = "idle" | "loading" | "success" | "denied" | "unavailable" | "timeout";

export interface Origin {
  lat: number;
  lng: number;
  source: "device" | "state";
  /** Only for device readings. */
  quality?: LocationQuality;
  accuracyKm?: number;
  /** Only for state picks, e.g. "Kano". */
  city?: string;
}

export interface NearbyOptions {
  count: number;
  majorHospitalsOnly?: boolean;
}

export interface NearbyFacilitiesState {
  status: GeoStatus;
  facilities: NearbyFacility[];
  origin: Origin | null;
  locate: (opts: NearbyOptions) => void;
  chooseState: (state: string, opts: NearbyOptions) => void;
}

export function useNearbyFacilities(): NearbyFacilitiesState {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [facilities, setFacilities] = useState<NearbyFacility[]>([]);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const requestId = useRef(0);

  const rankFrom = useCallback(async (o: Origin, opts: NearbyOptions) => {
    const id = ++requestId.current;
    setStatus("loading");
    const all = await loadFacilitiesNear(o.lat, o.lng);
    if (id !== requestId.current) return;
    setFacilities(
      rankByDistance(all, o.lat, o.lng, {
        count: opts.count,
        maxKm: NEARBY_RADIUS_KM,
        minResults: 3,
        majorHospitalsOnly: opts.majorHospitalsOnly,
      }),
    );
    setOrigin(o);
    setStatus("success");
  }, []);

  const locate = useCallback((opts: NearbyOptions) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void rankFrom(
          {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            source: "device",
            quality: locationQuality(pos.coords.accuracy),
            accuracyKm: pos.coords.accuracy / 1000,
          },
          opts,
        );
      },
      (err) => {
        if (err.code === GeolocationPositionError.PERMISSION_DENIED) setStatus("denied");
        else if (err.code === GeolocationPositionError.TIMEOUT) setStatus("timeout");
        else setStatus("unavailable");
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }, [rankFrom]);

  const chooseState = useCallback((state: string, opts: NearbyOptions) => {
    const c = STATE_CAPITALS[state];
    if (!c) return;
    void rankFrom({ lat: c.lat, lng: c.lng, source: "state", city: c.city }, opts);
  }, [rankFrom]);

  return { status, facilities, origin, locate, chooseState };
}
