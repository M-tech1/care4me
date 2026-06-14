"use client";
import { MapPin, Navigation, Loader2, AlertCircle, Phone, ExternalLink } from "lucide-react";
import { useNearbyFacilities } from "@/hooks/useNearbyFacilities";
import { formatDistance } from "@/lib/facilities/geo";
import type { FacilityType } from "@/lib/facilities/data";
import type { UrgencyLevel } from "@/types";

const TYPE_LABEL: Record<FacilityType, string> = {
  TEACHING_HOSPITAL:      "Teaching Hospital",
  FEDERAL_MEDICAL_CENTRE: "Federal Medical Centre",
  SPECIALIST_HOSPITAL:    "Specialist Hospital",
  GENERAL_HOSPITAL:       "General Hospital",
  PHC:                    "Primary Health Centre",
};

const TYPE_COLOR: Record<FacilityType, string> = {
  TEACHING_HOSPITAL:      "text-amber-400 bg-amber-500/10 border-amber-500/20",
  FEDERAL_MEDICAL_CENTRE: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  SPECIALIST_HOSPITAL:    "text-purple-400 bg-purple-500/10 border-purple-500/20",
  GENERAL_HOSPITAL:       "text-forest-400 bg-forest-500/10 border-forest-500/20",
  PHC:                    "text-teal-400 bg-teal-500/10 border-teal-500/20",
};

interface Props {
  urgencyLevel: UrgencyLevel;
}

export default function NearbyFacilities({ urgencyLevel }: Props) {
  const { status, facilities, find } = useNearbyFacilities();

  if (urgencyLevel === "SELF_CARE") return null;

  const isEmergency = urgencyLevel === "EMERGENCY";
  const label = isEmergency ? "nearest emergency hospitals" : "nearest clinics";

  if (status === "idle") {
    return (
      <div className="border-t border-white/5 pt-4">
        <button
          onClick={() => find(urgencyLevel)}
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
      <div className="border-t border-white/5 pt-4 flex items-center gap-2 text-sm font-body text-clay/40 justify-center py-2">
        <Loader2 size={14} className="animate-spin" />
        Finding {label}…
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="border-t border-white/5 pt-4">
        <div className="flex items-start gap-2 text-xs font-body text-clay/40 bg-white/3 rounded-xl p-3">
          <AlertCircle size={13} className="mt-0.5 flex-shrink-0 text-amber-400" />
          Location access was denied. Enable it in your browser settings to find nearby facilities.
        </div>
      </div>
    );
  }

  if (status === "unavailable" || status === "timeout") {
    return (
      <div className="border-t border-white/5 pt-4">
        <div className="flex items-start gap-2 text-xs font-body text-clay/40 bg-white/3 rounded-xl p-3">
          <AlertCircle size={13} className="mt-0.5 flex-shrink-0 text-amber-400" />
          Could not determine your location. Check your connection and try again.
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-white/5 pt-4 space-y-2">
      <p className="text-xs font-mono text-clay/30 uppercase tracking-widest flex items-center gap-1.5">
        <MapPin size={10} />
        {isEmergency ? "Nearest Emergency Hospitals" : "Nearest Clinics"}
      </p>

      {facilities.map((f) => (
        <div key={f.id} className="glass border border-white/8 rounded-xl p-3 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body font-medium text-clay leading-snug">{f.name}</p>
              <p className="text-xs font-body text-clay/40 mt-0.5 truncate">{f.address}</p>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${
                isEmergency ? "text-red-400 bg-red-500/10 border-red-500/20" : "text-forest-400 bg-forest-500/10 border-forest-500/20"
              }`}>
                {formatDistance(f.distanceKm)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${TYPE_COLOR[f.type]}`}>
              {TYPE_LABEL[f.type]}
            </span>
            {f.emergency && (
              <span className="text-xs font-mono text-red-400/70 bg-red-500/5 border border-red-500/15 px-2 py-0.5 rounded-full">
                24h Emergency
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 pt-0.5">
            {f.phone && (
              <a
                href={`tel:${f.phone}`}
                className="flex items-center gap-1 text-xs font-body text-clay/50 hover:text-forest-400 transition-colors"
              >
                <Phone size={11} />
                {f.phone}
              </a>
            )}
            <a
              href={`https://maps.google.com/maps?daddr=${f.lat},${f.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-body text-clay/50 hover:text-forest-400 transition-colors ml-auto"
            >
              <ExternalLink size={11} />
              Directions
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
