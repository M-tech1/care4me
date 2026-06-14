"use client";
import AppLayout from "@/components/layout/AppLayout";
import { useState, useCallback } from "react";
import { MapPin, Navigation, Loader2, AlertCircle, Phone, ExternalLink, Building2 } from "lucide-react";
import { findNearest, formatDistance, type NearbyFacility } from "@/lib/facilities/geo";
import type { FacilityType as FT } from "@/lib/facilities/data";

const TYPE_LABEL: Record<FT, string> = {
  TEACHING_HOSPITAL:      "Teaching Hospital",
  FEDERAL_MEDICAL_CENTRE: "Federal Medical Centre",
  SPECIALIST_HOSPITAL:    "Specialist Hospital",
  GENERAL_HOSPITAL:       "General Hospital",
  PHC:                    "Primary Health Centre",
};

const TYPE_COLOR: Record<FT, string> = {
  TEACHING_HOSPITAL:      "text-amber-400 bg-amber-500/10 border-amber-500/20",
  FEDERAL_MEDICAL_CENTRE: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  SPECIALIST_HOSPITAL:    "text-purple-400 bg-purple-500/10 border-purple-500/20",
  GENERAL_HOSPITAL:       "text-forest-400 bg-forest-500/10 border-forest-500/20",
  PHC:                    "text-teal-400 bg-teal-500/10 border-teal-500/20",
};

type FilterType = "all" | "emergency" | FT;

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all",                    label: "All"               },
  { key: "emergency",              label: "Emergency"         },
  { key: "TEACHING_HOSPITAL",      label: "Teaching Hospital" },
  { key: "FEDERAL_MEDICAL_CENTRE", label: "Federal Medical"  },
  { key: "GENERAL_HOSPITAL",       label: "General Hospital"  },
  { key: "PHC",                    label: "PHC"               },
];

type GeoStatus = "idle" | "loading" | "success" | "denied" | "unavailable" | "timeout";

export default function FacilitiesPage() {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [all, setAll] = useState<NearbyFacility[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");

  const findNearby = useCallback(() => {
    if (!navigator.geolocation) { setStatus("unavailable"); return; }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const results = findNearest(pos.coords.latitude, pos.coords.longitude, 20, false);
        setAll(results);
        setStatus("success");
      },
      (err) => {
        if (err.code === GeolocationPositionError.PERMISSION_DENIED) setStatus("denied");
        else if (err.code === GeolocationPositionError.TIMEOUT) setStatus("timeout");
        else setStatus("unavailable");
      },
      { timeout: 12000, maximumAge: 300_000 },
    );
  }, []);

  const visible = all.filter(f => {
    if (filter === "all") return true;
    if (filter === "emergency") return f.emergency;
    return f.type === filter;
  });

  return (
    <AppLayout>
      <div className="flex flex-col h-full overflow-hidden">

        {/* Header */}
        <div className="px-6 py-5 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-500/20 to-forest-700/20 border border-forest-500/20 flex items-center justify-center">
              <MapPin size={18} className="text-forest-400" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-clay text-xl">Nearby Facilities</h1>
              <p className="text-xs font-body text-clay/30">Hospitals and clinics close to you</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">

          {/* Idle / prompt to enable location */}
          {status === "idle" && (
            <div className="flex flex-col items-center justify-center h-full px-6 text-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-forest-500/10 to-forest-700/10 border border-forest-500/15 flex items-center justify-center">
                <Building2 size={36} className="text-forest-500/60" />
              </div>
              <div>
                <p className="font-body font-semibold text-clay text-base mb-1">Find care near you</p>
                <p className="text-sm font-body text-clay/40 leading-relaxed max-w-xs">
                  Share your location to see the nearest hospitals, clinics, and primary health centres in Nigeria, sorted by distance.
                </p>
              </div>
              <button
                onClick={findNearby}
                className="flex items-center gap-2 bg-gradient-to-r from-forest-500 to-forest-600 hover:from-forest-400 hover:to-forest-500 text-white px-6 py-3 rounded-2xl text-sm font-body font-semibold shadow-xl shadow-forest-900/50 transition-all"
              >
                <Navigation size={16} />
                Find facilities near me
              </button>
              <p className="text-xs font-body text-clay/20">
                Your location is used only to calculate distances — it is never stored.
              </p>
            </div>
          )}

          {/* Loading */}
          {status === "loading" && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Loader2 size={28} className="text-forest-400 animate-spin" />
              <p className="text-sm font-body text-clay/40">Getting your location…</p>
            </div>
          )}

          {/* Error states */}
          {(status === "denied" || status === "unavailable" || status === "timeout") && (
            <div className="flex flex-col items-center justify-center h-full px-6 gap-4">
              <AlertCircle size={32} className="text-amber-400" />
              <div className="text-center">
                <p className="font-body font-semibold text-clay mb-1">
                  {status === "denied" ? "Location access denied" : "Could not get location"}
                </p>
                <p className="text-sm font-body text-clay/40 max-w-xs leading-relaxed">
                  {status === "denied"
                    ? "Enable location access in your browser settings, then try again."
                    : "Check your connection or GPS signal and try again."}
                </p>
              </div>
              <button onClick={findNearby}
                className="flex items-center gap-2 glass border border-white/8 hover:border-white/15 text-clay/60 hover:text-clay px-5 py-2.5 rounded-xl text-sm font-body transition-all">
                <Navigation size={14} />
                Try again
              </button>
            </div>
          )}

          {/* Results */}
          {status === "success" && (
            <div className="flex flex-col h-full">

              {/* Filter bar */}
              <div className="px-4 pt-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide flex-shrink-0">
                {FILTERS.map(({ key, label }) => (
                  <button key={key} onClick={() => setFilter(key)}
                    className={`flex-shrink-0 text-xs font-body px-3 py-1.5 rounded-full border transition-all ${
                      filter === key
                        ? "bg-forest-600/30 border-forest-500/40 text-forest-300"
                        : "glass border-white/8 text-clay/40 hover:text-clay/70"
                    }`}>
                    {label}
                    {key !== "all" && (
                      <span className="ml-1 text-clay/30">
                        ({key === "emergency"
                          ? all.filter(f => f.emergency).length
                          : all.filter(f => f.type === key).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Facility list */}
              <div className="flex-1 overflow-y-auto px-4 pb-24 lg:pb-4 space-y-3 pt-2">
                {visible.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-clay/30 font-body text-sm">No facilities match this filter</p>
                  </div>
                )}

                {visible.map((f, i) => (
                  <div key={f.id} className="glass border border-white/8 rounded-2xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-mono text-clay/25">#{i + 1}</span>
                          <p className="text-sm font-body font-semibold text-clay leading-snug">{f.name}</p>
                        </div>
                        <p className="text-xs font-body text-clay/40 truncate">{f.address}</p>
                        <p className="text-xs font-mono text-clay/25 mt-0.5">{f.state} State</p>
                      </div>
                      <span className={`text-sm font-mono font-bold px-2.5 py-1 rounded-xl flex-shrink-0 ${
                        f.distanceKm < 5
                          ? "text-forest-400 bg-forest-500/15 border border-forest-500/20"
                          : "text-clay/50 bg-white/5 border border-white/8"
                      }`}>
                        {formatDistance(f.distanceKm)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${TYPE_COLOR[f.type]}`}>
                        {TYPE_LABEL[f.type]}
                      </span>
                      {f.emergency && (
                        <span className="text-xs font-mono text-red-400/80 bg-red-500/8 border border-red-500/20 px-2 py-0.5 rounded-full">
                          24h Emergency
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 pt-0.5">
                      {f.phone && (
                        <a href={`tel:${f.phone}`}
                          className="flex items-center gap-1.5 text-xs font-body text-clay/40 hover:text-forest-400 transition-colors">
                          <Phone size={11} />
                          {f.phone}
                        </a>
                      )}
                      <a
                        href={`https://maps.google.com/maps?daddr=${f.lat},${f.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs font-body text-clay/40 hover:text-forest-400 transition-colors ml-auto"
                      >
                        <ExternalLink size={11} />
                        Get directions
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer disclaimer */}
        {status !== "idle" && (
          <div className="px-6 py-3 border-t border-white/5 flex-shrink-0">
            <p className="text-xs font-body text-clay/20 text-center">
              Distances are approximate. Call ahead to confirm opening hours before visiting.
            </p>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
