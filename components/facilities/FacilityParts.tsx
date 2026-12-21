"use client";
import { AlertTriangle, ExternalLink, MapPin } from "lucide-react";
import { formatDistance, NEARBY_RADIUS_KM } from "@/lib/facilities/geo";
import type { FacilityKind, FacilityLevel, NearbyFacility } from "@/lib/facilities/types";
import type { Origin } from "@/hooks/useNearbyFacilities";
import { STATES } from "@/lib/nigeria";

const LEVEL_LABEL: Record<FacilityLevel, string> = {
  PRIMARY:   "Primary care",
  SECONDARY: "Hospital",
  TERTIARY:  "Teaching / specialist hospital",
};

const KIND_LABEL: Record<FacilityKind, string> = {
  HEALTH_POST:           "Health post",
  PRIMARY_CLINIC:        "Primary health clinic",
  PRIMARY_HEALTH_CENTRE: "Primary health centre",
  GENERAL_HOSPITAL:      "General hospital",
  SPECIALIST_HOSPITAL:   "Specialist hospital",
  TEACHING_HOSPITAL:     "Teaching hospital",
};

const LEVEL_COLOR: Record<FacilityLevel, string> = {
  PRIMARY:   "text-teal-400 bg-teal-500/10 border-teal-500/20",
  SECONDARY: "text-forest-400 bg-forest-500/10 border-forest-500/20",
  TERTIARY:  "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

export function FacilityCard({ f, rank, compact = false }: { f: NearbyFacility; rank?: number; compact?: boolean }) {
  const far = f.distanceKm > NEARBY_RADIUS_KM;
  return (
    <div className={`glass border border-veil/8 space-y-2 ${compact ? "rounded-xl p-3" : "rounded-2xl p-4"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            {rank !== undefined && <span className="text-xs font-mono text-clay/25">#{rank}</span>}
            <p className="text-sm font-body font-semibold text-clay leading-snug">{f.name}</p>
          </div>
          <p className="text-xs font-body text-clay/40 truncate">{f.lga}, {f.state} State</p>
        </div>
        <span className={`text-sm font-mono font-bold px-2.5 py-1 rounded-xl flex-shrink-0 border ${
          far
            ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
            : f.distanceKm < 5
              ? "text-forest-400 bg-forest-500/15 border-forest-500/20"
              : "text-clay/50 bg-veil/5 border-veil/8"
        }`}>
          {formatDistance(f.distanceKm)}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${LEVEL_COLOR[f.level]}`}>
          {f.kind ? KIND_LABEL[f.kind] : LEVEL_LABEL[f.level]}
        </span>
        {f.ownership !== "UNKNOWN" && (
          <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-veil/8 text-clay/40">
            {f.ownership === "PUBLIC" ? "Government" : "Private"}
          </span>
        )}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-body text-clay/40 hover:text-forest-400 transition-colors ml-auto"
        >
          <ExternalLink size={11} />
          Directions
        </a>
      </div>
    </div>
  );
}

export function OriginNote({ origin, onPickState }: { origin: Origin; onPickState: (state: string) => void }) {
  const imprecise = origin.source === "device" && origin.quality !== "precise";
  return (
    <div className={`rounded-xl p-3 text-xs font-body space-y-2 border ${
      imprecise ? "bg-amber-500/5 border-amber-500/20" : "glass border-veil/8"
    }`}>
      <p className="flex items-start gap-1.5 text-clay/50">
        {imprecise
          ? <AlertTriangle size={12} className="mt-0.5 flex-shrink-0 text-amber-400" />
          : <MapPin size={12} className="mt-0.5 flex-shrink-0 text-forest-400" />}
        <span>
          {origin.source === "state"
            ? <>Showing distances from <strong className="text-clay/70">{origin.city}</strong>.</>
            : imprecise
              ? <>Your location is only accurate to about <strong className="text-clay/70">{formatDistance(origin.accuracyKm ?? 0)}</strong>. Without GPS (on most laptops), it is guessed from your internet connection and can be in the wrong city. Choose your state if these results look wrong.</>
              : <>Using your device location (accurate to {formatDistance(origin.accuracyKm ?? 0)}).</>}
        </span>
      </p>
      <StatePicker onPick={onPickState} />
    </div>
  );
}

export function StatePicker({ onPick, label = "Wrong place? Choose your state:" }: { onPick: (state: string) => void; label?: string }) {
  return (
    <label className="flex items-center gap-2 text-clay/40">
      <span className="flex-shrink-0">{label}</span>
      <select
        defaultValue=""
        onChange={e => e.target.value && onPick(e.target.value)}
        className="flex-1 min-w-0 glass border border-veil/8 focus:border-forest-500/40 rounded-lg px-2 py-1 text-xs font-body text-clay bg-transparent outline-none cursor-pointer"
      >
        <option value="" className="bg-forest-950">Select state</option>
        {STATES.map(s => <option key={s} value={s} className="bg-forest-950">{s}</option>)}
      </select>
    </label>
  );
}

export function FarNotice({ facilities }: { facilities: NearbyFacility[] }) {
  if (facilities.length === 0 || facilities.some(f => f.distanceKm <= NEARBY_RADIUS_KM)) return null;
  return (
    <p className="text-xs font-body text-amber-400/80 bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
      We have no facilities on record within {NEARBY_RADIUS_KM} km of this point. These are the closest we know of. In an emergency, call 112.
    </p>
  );
}

export function DataCredit() {
  return (
    <p className="text-xs font-body text-clay/20 text-center">
      Facility locations: GRID3 Nigeria Health Facilities (CIESIN, CC BY 4.0). Not every facility is listed; call ahead to confirm opening hours.
    </p>
  );
}
