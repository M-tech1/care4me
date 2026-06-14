"use client";
import { useState, useCallback } from "react";
import { findNearest, type NearbyFacility } from "@/lib/facilities/geo";
import type { UrgencyLevel } from "@/types";

export type GeoStatus = "idle" | "loading" | "success" | "denied" | "unavailable" | "timeout";

export interface NearbyFacilitiesState {
  status: GeoStatus;
  facilities: NearbyFacility[];
  find: (urgency: UrgencyLevel) => void;
}

export function useNearbyFacilities(): NearbyFacilitiesState {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [facilities, setFacilities] = useState<NearbyFacility[]>([]);

  const find = useCallback((urgency: UrgencyLevel) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }

    setStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const results = findNearest(
          pos.coords.latitude,
          pos.coords.longitude,
          3,
          urgency === "EMERGENCY",
        );
        setFacilities(results);
        setStatus("success");
      },
      (err) => {
        if (err.code === GeolocationPositionError.PERMISSION_DENIED) setStatus("denied");
        else if (err.code === GeolocationPositionError.TIMEOUT) setStatus("timeout");
        else setStatus("unavailable");
      },
      { timeout: 10000, maximumAge: 300_000 },
    );
  }, []);

  return { status, facilities, find };
}
