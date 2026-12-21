"use client";
import AppLayout from "@/components/layout/AppLayout";
import { useState } from "react";
import { MapPin, Navigation, Loader2, AlertCircle, Building2 } from "lucide-react";
import { useNearbyFacilities } from "@/hooks/useNearbyFacilities";
import { FacilityCard, OriginNote, StatePicker, FarNotice, DataCredit } from "@/components/facilities/FacilityParts";
import type { NearbyFacility } from "@/lib/facilities/types";

type FilterType = "all" | "hospitals" | "primary" | "public";

const FILTERS: { key: FilterType; label: string; test: (f: NearbyFacility) => boolean }[] = [
  { key: "all",       label: "All",          test: () => true },
  { key: "hospitals", label: "Hospitals",    test: f => f.level !== "PRIMARY" },
  { key: "primary",   label: "Primary care", test: f => f.level === "PRIMARY" },
  { key: "public",    label: "Government",   test: f => f.ownership === "PUBLIC" },
];

const OPTS = { count: 40 };

export default function FacilitiesPage() {
  const { status, facilities, origin, locate, chooseState } = useNearbyFacilities();
  const [filter, setFilter] = useState<FilterType>("all");

  const findNearby = () => locate(OPTS);
  const pickState = (s: string) => chooseState(s, OPTS);
  const activeTest = FILTERS.find(x => x.key === filter)?.test ?? (() => true);
  const visible = facilities.filter(activeTest);

  return (
    <AppLayout>
      <div className="flex flex-col h-full overflow-hidden">

        <div className="px-6 py-5 border-b border-veil/5 flex-shrink-0">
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

        <div className="flex-1 overflow-y-auto">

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
              <div className="w-full max-w-xs text-xs font-body">
                <StatePicker onPick={pickState} label="Or choose your state:" />
              </div>
              <p className="text-xs font-body text-clay/20">
                Your location is used only to calculate distances. It is never stored.
              </p>
            </div>
          )}

          {status === "loading" && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Loader2 size={28} className="text-forest-400 animate-spin" />
              <p className="text-sm font-body text-clay/40">Finding facilities…</p>
            </div>
          )}

          {(status === "denied" || status === "unavailable" || status === "timeout") && (
            <div className="flex flex-col items-center justify-center h-full px-6 gap-4">
              <AlertCircle size={32} className="text-amber-400" />
              <div className="text-center">
                <p className="font-body font-semibold text-clay mb-1">
                  {status === "denied" ? "Location access denied" : "Could not get location"}
                </p>
                <p className="text-sm font-body text-clay/40 max-w-xs leading-relaxed">
                  {status === "denied"
                    ? "Enable location access in your browser settings, or choose your state below."
                    : "Check your connection or GPS signal, or choose your state below."}
                </p>
              </div>
              <button onClick={findNearby}
                className="flex items-center gap-2 glass border border-veil/8 hover:border-veil/15 text-clay/60 hover:text-clay px-5 py-2.5 rounded-xl text-sm font-body transition-all">
                <Navigation size={14} />
                Try again
              </button>
              <div className="w-full max-w-xs text-xs font-body">
                <StatePicker onPick={pickState} label="Choose your state:" />
              </div>
            </div>
          )}

          {status === "success" && origin && (
            <div className="flex flex-col h-full">

              <div className="px-4 pt-4 flex-shrink-0">
                <OriginNote origin={origin} onPickState={pickState} />
              </div>

              <div className="px-4 pt-3 pb-2 flex gap-2 overflow-x-auto scrollbar-hide flex-shrink-0">
                {FILTERS.map(({ key, label, test }) => (
                  <button key={key} onClick={() => setFilter(key)}
                    className={`flex-shrink-0 text-xs font-body px-3 py-1.5 rounded-full border transition-all ${
                      filter === key
                        ? "bg-forest-600/30 border-forest-500/40 text-forest-300"
                        : "glass border-veil/8 text-clay/40 hover:text-clay/70"
                    }`}>
                    {label}
                    {key !== "all" && <span className="ml-1 text-clay/30">({facilities.filter(test).length})</span>}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3 pt-2">
                <FarNotice facilities={facilities} />
                {visible.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-clay/30 font-body text-sm">No facilities match this filter</p>
                  </div>
                )}
                {visible.map((f, i) => <FacilityCard key={f.id} f={f} rank={i + 1} />)}
              </div>
            </div>
          )}
        </div>

        {status !== "idle" && (
          <div className="px-6 py-3 border-t border-veil/5 flex-shrink-0">
            <DataCredit />
          </div>
        )}

      </div>
    </AppLayout>
  );
}
