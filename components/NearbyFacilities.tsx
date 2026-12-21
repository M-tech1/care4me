"use client";
import { MapPin, Navigation, Loader2, AlertCircle } from "lucide-react";
import { useNearbyFacilities, type NearbyOptions } from "@/hooks/useNearbyFacilities";
import { FacilityCard, OriginNote, StatePicker, FarNotice, DataCredit } from "@/components/facilities/FacilityParts";
import type { UrgencyLevel } from "@/types";

interface Props {
  urgencyLevel: UrgencyLevel;
}

export default function NearbyFacilities({ urgencyLevel }: Props) {
  const { status, facilities, origin, locate, chooseState } = useNearbyFacilities();

  if (urgencyLevel === "SELF_CARE") return null;

  const isEmergency = urgencyLevel === "EMERGENCY";
  const label = isEmergency ? "nearest hospitals" : "nearest clinics";
  const opts: NearbyOptions = { count: 3, majorHospitalsOnly: isEmergency };
  const pickState = (s: string) => chooseState(s, opts);

  if (status === "idle") {
    return (
      <div className="border-t border-veil/5 pt-4">
        <button
          onClick={() => locate(opts)}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-body border transition-all ${
            isEmergency
              ? "border-red-500/30 text-red-400 hover:bg-red-950/20"
              : "border-forest-500/30 text-forest-400 hover:bg-forest-900/20"
          }`}
        >
          <Navigation size={14} />
          Find {label} near me
        </button>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="border-t border-veil/5 pt-4 flex items-center gap-2 text-sm font-body text-clay/40 justify-center py-2">
        <Loader2 size={14} className="animate-spin" />
        Finding {label}…
      </div>
    );
  }

  if (status !== "success" || !origin) {
    return (
      <div className="border-t border-veil/5 pt-4">
        <div className="text-xs font-body text-clay/40 bg-veil/3 rounded-xl p-3 space-y-2">
          <p className="flex items-start gap-2">
            <AlertCircle size={13} className="mt-0.5 flex-shrink-0 text-amber-400" />
            {status === "denied"
              ? "Location access was denied."
              : "Could not determine your location."}
          </p>
          <StatePicker onPick={pickState} label="Choose your state:" />
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-veil/5 pt-4 space-y-2">
      <p className="text-xs font-mono text-clay/30 uppercase tracking-widest flex items-center gap-1.5">
        <MapPin size={10} />
        {isEmergency ? "Nearest Hospitals" : "Nearest Clinics"}
      </p>
      <OriginNote origin={origin} onPickState={pickState} />
      <FarNotice facilities={facilities} />
      {facilities.map(f => <FacilityCard key={f.id} f={f} compact />)}
      <DataCredit />
    </div>
  );
}
