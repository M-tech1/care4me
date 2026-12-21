"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Droplets,
  HeartPulse,
  Lightbulb,
  MapPin,
  Navigation,
  Pill,
  ShieldCheck,
  AlertTriangle,
  CalendarClock,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Logo from "@/components/Logo";
import { getSeasonalRisks, SEASONAL_RISKS } from "@/lib/health/seasonal";
import { rankByDistance, formatDistance } from "@/lib/facilities/geo";
import type { Facility } from "@/lib/facilities/types";
import { MAS_SHORT_CODE, RED_FLAGS } from "@/lib/health/medicines";

// ── Animation helpers ─────────────────────────────────────────────────────────

function useInView<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

// Steps 0..count-1 on a loop while visible; `cycle` counts completed loops. Reduced motion pins the final step.
function useDemoSteps(count: number, stepMs: number, active: boolean): { step: number; cycle: number } {
  const [state, setState] = useState({ step: 0, cycle: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState({ step: count - 1, cycle: 0 });
      return;
    }
    if (!active) return;
    const id = setInterval(() => {
      setState((s) => (s.step + 1 >= count ? { step: 0, cycle: s.cycle + 1 } : { step: s.step + 1, cycle: s.cycle }));
    }, stepMs);
    return () => clearInterval(id);
  }, [count, stepMs, active]);
  return state;
}

// ── Shared pieces ─────────────────────────────────────────────────────────────

function DemoWindow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-forest-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-gold/10 blur-3xl pointer-events-none" />
      <div className="relative glass border border-veil/10 rounded-3xl overflow-hidden shadow-2xl shadow-black/30">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-veil/5 bg-veil/3">
          <div className="flex items-center gap-2 min-w-0">
            <Logo variant="mark" className="h-5" />
            <span className="text-xs font-mono text-clay/50 truncate">{title}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
            <div className="w-1.5 h-1.5 rounded-full bg-forest-400 animate-pulse" />
            <span className="text-xs font-mono text-forest-400">live</span>
          </div>
        </div>
        <div className="h-[29rem] overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

interface ShowcaseCopy {
  eyebrow: string;
  icon: LucideIcon;
  title: React.ReactNode;
  lead: string;
  points: string[];
  cta: { label: string; href: string };
}

function ShowcaseRow({ copy, flip, children }: { copy: ShowcaseCopy; flip?: boolean; children: React.ReactNode }) {
  const Icon = copy.icon;
  return (
    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
      <div className={`min-w-0 ${flip ? "lg:order-2" : ""}`}>
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-forest-500/15 border border-forest-500/20 flex items-center justify-center">
            <Icon size={16} className="text-forest-400" />
          </div>
          <span className="font-mono text-xs text-forest-400 uppercase tracking-widest">{copy.eyebrow}</span>
        </div>
        <h3 className="font-display text-3xl md:text-4xl font-bold text-clay mb-4 leading-tight">{copy.title}</h3>
        <p className="font-body text-clay/55 text-base md:text-lg leading-relaxed mb-6">{copy.lead}</p>
        <ul className="space-y-3 mb-8">
          {copy.points.map((p) => (
            <li key={p} className="flex gap-3 text-sm font-body text-clay/70 leading-relaxed">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-forest-400 flex-shrink-0" />
              {p}
            </li>
          ))}
        </ul>
        <Link
          href={copy.cta.href}
          className="inline-flex items-center gap-2 text-sm font-body font-medium text-forest-400 hover:text-forest-300 transition-colors group"
        >
          {copy.cta.label}
          <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
      <div className={`min-w-0 ${flip ? "lg:order-1" : ""}`}>{children}</div>
    </div>
  );
}

// ── Health tips demo ──────────────────────────────────────────────────────────

const DEMO_TIPS: { icon: LucideIcon; title: string; tag: string; body: string }[] = [
  { icon: HeartPulse, title: "Blood pressure management", tag: "For you · hypertension", body: "Check your BP at a pharmacy this week. Cut extra salt and take your medicine even when you feel fine." },
  { icon: Droplets,   title: "Typhoid prevention",        tag: "Year-round",            body: "Drink boiled or sachet water and wash hands with soap before eating." },
  { icon: Sparkles,   title: "Hand hygiene",              tag: "Everyday",              body: "Twenty seconds with soap prevents most infections. Sanitiser works when soap isn't around." },
];

function TipsDemo() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const { step } = useDemoSteps(7, 1400, inView);
  const risk = useMemo(() => getSeasonalRisks(new Date(), "Lagos")[0]?.risk ?? SEASONAL_RISKS[0], []);
  const read = step >= 5;

  return (
    <div ref={ref}>
      <DemoWindow title="health tips · lagos">
        <div className="p-4 space-y-3">
          <div className="rounded-2xl border border-gold/25 bg-gold/5 p-4 chat-in">
            <div className="flex items-center gap-2 mb-2">
              <CalendarClock size={14} className="text-gold" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-gold">This month · {risk.title}</span>
            </div>
            <p className="text-xs font-body text-clay/70 leading-relaxed mb-2">{risk.message}</p>
            <div className="flex items-start gap-2 text-xs font-body text-clay/55">
              <Check size={12} className="text-forest-400 flex-shrink-0 mt-0.5" />
              {risk.actions[0]}
            </div>
          </div>

          {DEMO_TIPS.map((tip, i) => {
            if (step < i + 1) return null;
            const Icon = tip.icon;
            const isRead = i === 0 && read;
            return (
              <div key={tip.title} className={`rounded-2xl border p-3.5 chat-in transition-colors duration-500 ${isRead ? "border-forest-500/30 bg-forest-500/5" : "border-veil/8 bg-veil/3"}`}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-forest-500/15 flex items-center justify-center flex-shrink-0">
                    <Icon size={15} className="text-forest-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-body font-semibold text-clay truncate">{tip.title}</p>
                      {isRead && (
                        <span className="chat-in flex items-center gap-1 text-[10px] font-mono text-forest-400 flex-shrink-0">
                          <Check size={11} /> read
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-mono text-clay/35 uppercase tracking-wider mb-1">{tip.tag}</p>
                    {i === 0 && <p className="text-xs font-body text-clay/55 leading-relaxed">{tip.body}</p>}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="pt-1">
            <div className="flex justify-between text-[10px] font-mono text-clay/35 mb-1.5">
              <span>Weekly progress</span>
              <span>{read ? 1 : 0} of 6 read</span>
            </div>
            <div className="h-1.5 rounded-full bg-veil/5 overflow-hidden">
              <div className={`h-full rounded-full bg-forest-500 transition-all duration-700 ${read ? "w-1/6" : "w-0"}`} />
            </div>
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}

// ── Facilities map demo ───────────────────────────────────────────────────────

const DEMO_LOCATION = { lat: 6.505, lng: 3.355, label: "Surulere, Lagos" };
// Real entries from the GRID3 dataset (public/facilities/6_3.json), so the demo matches the app.
const DEMO_FACILITIES: Facility[] = [
  { id: "707",   name: "Akerele Primary Health Center", level: "PRIMARY",   kind: "PRIMARY_HEALTH_CENTRE", ownership: "PUBLIC",  state: "Lagos", lga: "Surulere", lat: 6.50561, lng: 3.35475 },
  { id: "1996",  name: "The American Hospital",         level: "SECONDARY", kind: "GENERAL_HOSPITAL",      ownership: "PRIVATE", state: "Lagos", lga: "Surulere", lat: 6.50575, lng: 3.35312 },
  { id: "52575", name: "Specialist Hospital",           level: "SECONDARY",                                ownership: "PRIVATE", state: "Lagos", lga: "Surulere", lat: 6.50707, lng: 3.35707 },
];
const MAP_W = 400;
const MAP_H = 200;

// A hand-drawn street grid: it suggests a city without loading real map tiles.
const ROADS_MAJOR = ["M -10 150 C 90 140, 170 170, 260 150 S 380 120, 410 128", "M 140 -10 C 150 60, 128 140, 150 240", "M 300 -10 L 285 240"];
const ROADS_MINOR = [
  "M -10 60 L 410 78", "M -10 205 L 410 190", "M 60 -10 L 78 240", "M 220 -10 L 212 240", "M 360 -10 L 352 240",
  "M -10 105 L 140 110", "M 150 30 L 300 40", "M 285 100 L 410 95", "M 30 170 L 140 175", "M 222 205 L 290 210",
];

function FacilitiesDemo() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const { step, cycle } = useDemoSteps(7, 1300, inView);
  const facilities = useMemo(() => {
    const near = rankByDistance(DEMO_FACILITIES, DEMO_LOCATION.lat, DEMO_LOCATION.lng, { count: 3, maxKm: 50 });
    const maxKm = Math.max(...near.map((f) => f.distanceKm));
    const cx = MAP_W / 2;
    const cy = MAP_H / 2;
    return near.map((f) => {
      // Real bearing from the user; radius uses sqrt(distance) so a very close facility doesn't sit on the user dot.
      const dx = (f.lng - DEMO_LOCATION.lng) * 111.32 * Math.cos((DEMO_LOCATION.lat * Math.PI) / 180);
      const dy = (f.lat - DEMO_LOCATION.lat) * 110.57;
      const r = 80 * Math.sqrt(f.distanceKm / maxKm) / (f.distanceKm || 1);
      return {
        ...f,
        x: Math.min(MAP_W - 20, Math.max(20, cx + dx * r)),
        y: Math.min(MAP_H - 10, Math.max(30, cy - dy * r)),
      };
    });
  }, []);
  const located = step >= 1;
  const nearest = facilities[0];

  return (
    <div ref={ref}>
      <DemoWindow title="nearby care · clinic visit">
        <div className="relative">
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full h-auto block bg-clay/[0.03]" aria-hidden="true">
            <path d="M -10 194 C 80 176, 150 198, 240 180 S 360 168, 410 172 L 410 210 L -10 210 Z" className="fill-forest-500/15" />
            <rect x="166" y="86" width="42" height="34" rx="4" className="fill-forest-500/10" />
            <rect x="314" y="40" width="34" height="44" rx="4" className="fill-forest-500/10" />
            {ROADS_MINOR.map((d) => <path key={d} d={d} className="stroke-clay/10" strokeWidth="2" fill="none" />)}
            {ROADS_MAJOR.map((d) => <path key={d} d={d} className="stroke-clay/15" strokeWidth="6" fill="none" strokeLinecap="round" />)}

            {step >= 4 && nearest && (
              <path
                key={`route-${cycle}`}
                d={`M ${MAP_W / 2} ${MAP_H / 2} L ${nearest.x} ${MAP_H / 2} L ${nearest.x} ${nearest.y}`}
                className="stroke-forest-400 map-route"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
              />
            )}

            {located && facilities.map((f, i) => (
              <g key={`${f.id}-${cycle}`} className="map-pin" style={{ animationDelay: `${i * 0.18}s` }}>
                <g transform={`translate(${f.x} ${f.y})`}>
                  <path d="M0 0 C -7 -9, -9 -13, -9 -17 A 9 9 0 1 1 9 -17 C 9 -13, 7 -9, 0 0 Z" className={i === 0 && step >= 3 ? "fill-gold" : "fill-forest-500"} />
                  <circle cy="-17" r="3.4" className="fill-forest-950" />
                </g>
              </g>
            ))}

            <circle cx={MAP_W / 2} cy={MAP_H / 2} r="14" className="fill-forest-400/20 map-ping" />
            <circle cx={MAP_W / 2} cy={MAP_H / 2} r="6.5" className="fill-forest-400 stroke-white" strokeWidth="2" />
          </svg>

          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full glass border border-veil/10 text-[10px] font-mono text-clay/70">
            <Navigation size={10} className="text-forest-400" />
            {located ? DEMO_LOCATION.label : "Finding your location…"}
          </div>
        </div>

        <div className="p-3 space-y-2">
          {facilities.map((f, i) => {
            if (step < 2) return null;
            const active = i === 0 && step >= 3;
            return (
              <div
                key={`${f.id}-${cycle}`}
                className={`chat-in flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-500 ${active ? "border-gold/40 bg-gold/5" : "border-veil/8 bg-veil/3"}`}
                style={{ animationDelay: `${i * 0.12}s`, opacity: 0 }}
              >
                <MapPin size={14} className={active ? "text-gold flex-shrink-0" : "text-forest-400 flex-shrink-0"} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-body font-semibold text-clay truncate">{f.name}</p>
                  <p className="text-[10px] font-mono text-clay/35 truncate">{f.lga}, {f.state}</p>
                </div>
                <span className="text-[11px] font-mono text-clay/60 flex-shrink-0">{formatDistance(f.distanceKm)}</span>
              </div>
            );
          })}
          {step >= 4 && nearest && (
            <div className="chat-in flex gap-2 pt-1">
              <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-forest-500 text-white text-xs font-body font-medium py-2">
                <Navigation size={12} /> Directions
              </span>
            </div>
          )}
        </div>
      </DemoWindow>
    </div>
  );
}

// ── Medicine check demo ───────────────────────────────────────────────────────

const DEMO_PIN = "4829 1736 5501";
const DEMO_FLAGS = RED_FLAGS.filter((f) => ["no-nafdac", "expiry", "seal", "price"].includes(f.id));

function MedicinesDemo() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const { step, cycle } = useDemoSteps(8, 1300, inView);
  const genuine = cycle % 2 === 0;

  return (
    <div ref={ref}>
      <DemoWindow title="medicine check · nafdac mas">
        <div className="p-4 space-y-3">
          <div className="rounded-2xl border border-veil/8 bg-veil/3 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Pill size={14} className="text-forest-400" />
                <span className="text-xs font-body font-semibold text-clay">Artemether-lumefantrine 80/480</span>
              </div>
              <span className="text-[10px] font-mono text-clay/35">24 tablets</span>
            </div>
            <div className="relative h-9 rounded-lg border border-dashed border-veil/15 flex items-center justify-center overflow-hidden">
              <span className="font-mono text-sm tracking-[0.2em] text-clay">{DEMO_PIN}</span>
              <div className={`absolute inset-y-0 left-0 bg-gold/90 transition-all duration-1000 ease-out ${step >= 1 ? "w-0" : "w-full"}`}>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono uppercase tracking-widest text-forest-950 whitespace-nowrap">
                  Scratch here
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 min-h-[7.5rem]">
            {step >= 2 && (
              <div className="flex justify-end chat-in">
                <div className="max-w-[80%] rounded-2xl rounded-br-md bg-forest-500 px-3.5 py-2">
                  <p className="text-[10px] font-mono text-white/70">SMS to {MAS_SHORT_CODE}</p>
                  <p className="text-xs font-mono text-white">{DEMO_PIN.replace(/ /g, "")}</p>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="flex gap-1 px-3.5 py-3 rounded-2xl bg-veil/5 w-fit chat-in">
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-clay/50" />
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-clay/50" />
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-clay/50" />
              </div>
            )}
            {step >= 4 && (
              genuine ? (
                <div className="chat-in max-w-[85%] rounded-2xl rounded-bl-md border border-forest-500/30 bg-forest-500/10 px-3.5 py-2.5 flex gap-2">
                  <ShieldCheck size={15} className="text-forest-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-body text-clay/80 leading-relaxed">Genuine product. Check the expiry date before use.</p>
                </div>
              ) : (
                <div className="chat-in max-w-[85%] rounded-2xl rounded-bl-md border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 flex gap-2">
                  <AlertTriangle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-body text-red-400 leading-relaxed">This code has already been used. Don&apos;t take it. Return it and report to NAFDAC.</p>
                </div>
              )
            )}
          </div>

          <div className="rounded-2xl border border-veil/8 bg-veil/3 p-3.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-clay/35 mb-2">Then check the pack</p>
            <div className="space-y-1.5">
              {DEMO_FLAGS.map((flag, i) => {
                const flagged = !genuine && step >= 5 && flag.id === "price";
                const cleared = genuine && step >= 5 + Math.floor(i / 2);
                return (
                  <div key={flag.id} className="flex items-center gap-2 text-[11px] font-body text-clay/60">
                    <span
                      className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                        flagged ? "bg-red-500 border-red-500" : cleared ? "border-forest-500/50 bg-forest-500/10" : "border-veil/20"
                      }`}
                    >
                      {flagged && <Check size={10} className="text-white" />}
                    </span>
                    <span className="truncate">{flag.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────

const COPY: Record<"tips" | "facilities" | "medicines", ShowcaseCopy> = {
  tips: {
    eyebrow: "Health tips",
    icon: Lightbulb,
    title: <>Advice for your season,{" "}<br className="hidden sm:inline" />your state, your health</>,
    lead: "Care4Me reads the calendar and your profile, so the tips you see match what is going around in your part of Nigeria and the conditions you live with.",
    points: [
      "Seasonal risk alerts for malaria, Lassa fever, meningitis and cholera, by geopolitical zone",
      "Tips tailored to your profile: hypertension, diabetes, sickle cell, pregnancy",
      "Track what you have read each week and pick up where you left off",
    ],
    cta: { label: "See your health tips", href: "/tips" },
  },
  facilities: {
    eyebrow: "Nearby facilities",
    icon: MapPin,
    title: <>From &ldquo;what should I do?&rdquo;{" "}<br className="hidden sm:inline" />to &ldquo;where do I go?&rdquo;</>,
    lead: "When your triage result says visit a clinic or go to hospital, Care4Me shows the nearest right facility on a map, from PHCs to teaching hospitals.",
    points: [
      "Matched to your urgency: clinics for a CLINIC VISIT, general and teaching hospitals for an EMERGENCY",
      "Over 50,000 facilities from the national registry, with one tap for directions",
      "Covers PHCs, general hospitals, federal medical centres and teaching hospitals",
    ],
    cta: { label: "Find care near you", href: "/facilities" },
  },
  medicines: {
    eyebrow: "Medicine check",
    icon: Pill,
    title: <>Know your medicine{" "}<br className="hidden sm:inline" />is real before you take it</>,
    lead: "Fake drugs are a real risk in Nigeria. Care4Me walks you through NAFDAC's scratch-code check and the warning signs on the pack.",
    points: [
      `Step-by-step NAFDAC Mobile Authentication: scratch the PIN and text it free to ${MAS_SHORT_CODE}`,
      "Look up the NAFDAC number in the Greenbook",
      "A red-flag checklist for the pack, the seal, the price and the seller, and how to report a fake",
    ],
    cta: { label: "Check a medicine", href: "/medicines" },
  },
};

export function FeatureShowcases() {
  return (
    <section id="tools" className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <p className="font-mono text-xs text-forest-400 uppercase tracking-widest mb-3">Beyond the chat</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-clay mb-4">
            One companion for
            <br />
            every step of care
          </h2>
          <p className="font-body text-clay/50 text-lg max-w-2xl mx-auto">
            Stay ahead of seasonal illness, find the right facility fast, and make sure the medicine you buy is genuine.
          </p>
        </div>
        <div className="space-y-28">
          <ShowcaseRow copy={COPY.tips}><TipsDemo /></ShowcaseRow>
          <ShowcaseRow copy={COPY.facilities} flip><FacilitiesDemo /></ShowcaseRow>
          <ShowcaseRow copy={COPY.medicines}><MedicinesDemo /></ShowcaseRow>
        </div>
      </div>
    </section>
  );
}
