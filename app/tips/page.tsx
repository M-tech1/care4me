"use client";
import AppLayout from "@/components/layout/AppLayout";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Droplets, Baby, Heart, Shield, Apple, Sparkles, Lightbulb, Check, RefreshCw, CalendarClock, ExternalLink, Pill } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile, updateTipsRead } from "@/lib/firebase/db";
import { getSeasonalRisks, NCDC_URL } from "@/lib/health/seasonal";

const TIPS = [
  {
    id: "1", category: "malaria",
    title: "Malaria Prevention",
    content: "Malaria risk in Nigeria peaks during the rainy season. Sleep under an insecticide-treated net (ITN) every night. Remove any stagnant water around your home — in tyres, flowerpots, and drainage areas. Visit a clinic immediately if you develop fever, chills, or headache.",
    seasonal: "Rainy Season (April–October) · High Risk",
    icon: Droplets, color: "from-blue-600 to-blue-800", badge: "bg-blue-500/20 text-blue-300 border-blue-500/20",
  },
  {
    id: "2", category: "hypertension",
    title: "Blood Pressure Management",
    content: "Monitor your blood pressure regularly at a pharmacy or clinic. Reduce salt — avoid adding extra salt and limit processed foods. Take your prescribed medication consistently, even when you feel fine. A 30-minute walk daily helps manage blood pressure naturally.",
    seasonal: "Year-round · Ongoing management",
    icon: Heart, color: "from-red-600 to-red-800", badge: "bg-red-500/20 text-red-300 border-red-500/20",
  },
  {
    id: "3", category: "typhoid",
    title: "Typhoid Prevention",
    content: "Typhoid fever is common in Nigeria. Always drink boiled or sachet water. Wash hands with soap before eating and after using the toilet. Avoid street food prepared in unhygienic conditions. Get vaccinated if you haven't — ask your doctor about the typhoid vaccine.",
    seasonal: "Year-round · Higher during rainy season",
    icon: Shield, color: "from-purple-600 to-purple-800", badge: "bg-purple-500/20 text-purple-300 border-purple-500/20",
  },
  {
    id: "4", category: "pregnancy",
    title: "Antenatal Care — Third Trimester",
    content: "You are in your third trimester. Attend antenatal visits every 2–4 weeks. Know the warning signs: heavy bleeding, severe headache, swollen hands or face, reduced baby movement. Go to hospital immediately if any of these occur. Sleep on your left side to improve blood flow.",
    seasonal: "Pregnancy Week 28–42 · Close monitoring",
    icon: Baby, color: "from-pink-600 to-pink-800", badge: "bg-pink-500/20 text-pink-300 border-pink-500/20",
  },
  {
    id: "5", category: "nutrition",
    title: "Balanced Nigerian Diet for Diabetes",
    content: "Limit white rice, eba, and sugary drinks. Choose smaller portions of complex carbohydrates. Add more vegetables to your meals — spinach (efo), bitter leaf, and ugwu are nutritious and affordable. Eat regularly to keep blood sugar stable. Avoid skipping meals.",
    seasonal: "Year-round · Diabetes management",
    icon: Apple, color: "from-forest-600 to-forest-800", badge: "bg-forest-500/20 text-forest-300 border-forest-500/20",
  },
  {
    id: "6", category: "hygiene",
    title: "Hand Hygiene — Your Best Defence",
    content: "Washing hands with soap for 20 seconds prevents most infectious diseases. Always wash after using the toilet, before cooking, and before eating. Where soap is unavailable, use an alcohol-based hand sanitizer with at least 60% alcohol content.",
    seasonal: "Year-round essential practice",
    icon: Sparkles, color: "from-teal-600 to-teal-800", badge: "bg-teal-500/20 text-teal-300 border-teal-500/20",
  },
];

const CATEGORIES = ["All", "Malaria", "Hypertension", "Typhoid", "Pregnancy", "Nutrition", "Hygiene"];

function SeasonalPanel({ state }: { state?: string }) {
  const risks = getSeasonalRisks(new Date(), state);
  return (
    <div className="glass border border-veil/8 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarClock size={15} className="text-forest-400" />
          <h2 className="text-xs font-mono text-clay/50 uppercase tracking-widest">This season in {state ?? "Nigeria"}</h2>
        </div>
        <a href={NCDC_URL} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-body text-forest-400 hover:underline">
          NCDC updates <ExternalLink size={11} />
        </a>
      </div>

      {!state && (
        <p className="text-xs font-body text-clay/50">
          <Link href="/profile" className="text-forest-400 underline">Add your state</Link> to see seasonal risks for where you live.
        </p>
      )}

      {risks.length === 0 ? (
        <p className="text-sm font-body text-clay/50">No major seasonal risks flagged for this month.</p>
      ) : risks.map(({ risk, level }) => (
        <div key={risk.id} className="border-t border-veil/5 pt-3 first:border-0 first:pt-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-body font-semibold text-sm text-clay">{risk.title}</span>
            <span className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
              level === "high" ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-amber-400 border-amber-500/30 bg-amber-500/10"
            }`}>{level === "high" ? "High seasonal risk" : "Seasonal risk"}</span>
          </div>
          <p className="text-sm font-body text-clay/60 leading-relaxed mb-2">{risk.message}</p>
          <ul className="space-y-1">
            {risk.actions.map(a => (
              <li key={a} className="flex gap-2 text-xs font-body text-clay/55">
                <span className="text-forest-400">→</span>{a}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="text-[11px] font-body text-clay/30">
        Based on typical seasonal patterns, not live outbreak reports. Check NCDC for current situation reports.
      </p>
    </div>
  );
}

export default function TipsPage() {
  const { user } = useAuth();
  const [tipsRead, setTipsRead] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");
  const [persisting, setPersisting] = useState(false);
  const [state, setState] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid)
      .then(profile => {
        if (profile?.tipsRead) setTipsRead(profile.tipsRead);
        setState(profile?.state || undefined);
      })
      .catch(console.error);
  }, [user]);

  const markRead = async (id: string) => {
    if (tipsRead.includes(id) || !user) return;
    const updated = [...tipsRead, id];
    setTipsRead(updated);
    setPersisting(true);
    updateTipsRead(user.uid, updated)
      .catch(console.error)
      .finally(() => setPersisting(false));
  };

  const clearRead = async () => {
    if (!user) return;
    setTipsRead([]);
    updateTipsRead(user.uid, []).catch(console.error);
  };

  const filtered = filter === "All" ? TIPS : TIPS.filter(t => t.category === filter.toLowerCase());
  const unread = TIPS.filter(t => !tipsRead.includes(t.id)).length;

  return (
    <AppLayout>
      <div className="flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-5 border-b border-veil/5 flex-shrink-0">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h1 className="font-display font-semibold text-clay text-xl">Health Tips</h1>
              <p className="text-xs font-body text-clay/30 mt-0.5">
                Nigeria health guidance
                {unread > 0 && (
                  <span className="ml-2 whitespace-nowrap bg-forest-500/20 text-forest-400 border border-forest-500/20 text-xs font-mono px-1.5 py-0.5 rounded-full">
                    {unread} unread
                  </span>
                )}
                {persisting && <span className="ml-2 text-clay/20">saving…</span>}
              </p>
            </div>
            <button onClick={clearRead} aria-label="Mark all unread"
              className="flex items-center gap-2 flex-shrink-0 whitespace-nowrap glass border border-veil/8 hover:border-veil/15 text-clay/50 hover:text-clay px-4 py-2 rounded-xl text-xs font-body transition-all">
              <RefreshCw size={13} />
              <span className="hidden sm:inline">Mark all unread</span>
            </button>
          </div>

          {/* Category filter */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setFilter(cat)}
                className={`flex-shrink-0 text-xs font-body px-3 py-1.5 rounded-full border transition-all ${
                  filter === cat
                    ? "bg-forest-600/30 border-forest-500/40 text-forest-300"
                    : "glass border-veil/8 text-clay/40 hover:text-clay/70"
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tips list */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-3 pb-4">
            <SeasonalPanel state={state} />
            <Link href="/medicines"
              className="flex items-center gap-3 glass border border-veil/8 hover:border-forest-500/30 rounded-2xl px-5 py-4 transition-all">
              <Pill size={16} className="text-forest-400" />
              <span className="flex-1 text-sm font-body text-clay/70">Worried a medicine might be fake? Check it with NAFDAC tools.</span>
              <span className="text-xs font-body text-forest-400">Medicine check →</span>
            </Link>
            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Lightbulb size={36} className="text-clay/20 mx-auto mb-3" />
                <p className="text-clay/30 font-body text-sm">No tips in this category</p>
              </div>
            )}

            {filtered.map((tip) => {
              const Icon = tip.icon;
              const isRead = tipsRead.includes(tip.id);
              return (
                <div key={tip.id}
                  className={`rounded-2xl border transition-all ${
                    isRead ? "glass border-veil/5 opacity-60" : "bg-veil/3 border-veil/8 hover:border-veil/12"
                  }`}>
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tip.color} flex items-center justify-center flex-shrink-0 shadow-lg ${isRead ? "opacity-50" : ""}`}>
                        <Icon size={20} className="text-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <span className={`inline-block text-xs font-mono px-2 py-0.5 rounded-full border mb-1.5 ${tip.badge}`}>
                              {tip.category}
                            </span>
                            <h3 className={`font-body font-semibold text-sm leading-snug ${isRead ? "text-clay/50" : "text-clay"}`}>
                              {tip.title}
                            </h3>
                          </div>
                          {!isRead && (
                            <button onClick={() => markRead(tip.id)}
                              className="flex-shrink-0 w-7 h-7 rounded-full border border-forest-500/40 text-forest-400 hover:bg-forest-500/20 flex items-center justify-center transition-all mt-1">
                              <Check size={13} />
                            </button>
                          )}
                        </div>

                        <p className={`text-xs font-body leading-relaxed ${isRead ? "text-clay/35" : "text-clay/55"}`}>
                          {tip.content}
                        </p>

                        <div className="flex items-center gap-1.5 mt-3">
                          <div className="w-1 h-1 rounded-full bg-clay/20" />
                          <p className="text-xs font-mono text-clay/25">{tip.seasonal}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-3 border-t border-veil/5 flex-shrink-0">
          <p className="text-xs font-body text-clay/20 text-center">
            Tips are for general wellness guidance only. Always consult your doctor before making health decisions.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
