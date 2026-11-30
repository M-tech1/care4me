"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Heart, MessageCircle, Lightbulb, User, LogOut, Menu, X, Activity, MapPin, Shield, Loader2, HeartPulse, Pill } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/firebase/auth";
import { getUserProfile, recordConsent, getDueFollowUps, respondToFollowUp } from "@/lib/firebase/db";
import { pickFollowUpToShow, followUpPrompt } from "@/lib/followUps";
import type { FollowUp, FollowUpStatus } from "@/types";
import { CONSENT_VERSION } from "@/lib/legal";
import ConsentCheckbox from "@/components/ConsentCheckbox";
import ThemeToggle from "@/components/ThemeToggle";

const NAV = [
  { href: "/chat",       icon: MessageCircle, label: "AI Chat",      sub: "Triage assistant"   },
  { href: "/tips",       icon: Lightbulb,     label: "Health Tips",  sub: "Personalized"       },
  { href: "/facilities", icon: MapPin,        label: "Facilities",   sub: "Find nearby care"   },
  { href: "/medicines",  icon: Pill,          label: "Medicine Check", sub: "Spot fake drugs"  },
  { href: "/profile",    icon: User,          label: "My Profile",   sub: "Medical history"    },
];

// The bottom bar only fits four items; Medicine Check lives in the sidebar and drawer.
const MOBILE_NAV = NAV.filter(n => n.href !== "/medicines");

// AppLayout remounts on every page; remember a confirmed consent so navigation doesn't re-fetch it.
let consentConfirmedFor: string | null = null;

type ConsentState = "checking" | "needed" | "ok";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState<ConsentState>(
    user && consentConfirmedFor === user.uid ? "ok" : "checking"
  );

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    if (consentConfirmedFor === user.uid) { setConsent("ok"); return; }
    getUserProfile(user.uid)
      .then(p => {
        if (p?.consentVersion === CONSENT_VERSION) {
          consentConfirmedFor = user.uid;
          setConsent("ok");
        } else {
          setConsent("needed");
        }
      })
      .catch(() => setConsent("needed"));
  }, [user]);

  const handleSignOut = async () => {
    consentConfirmedFor = null;
    await signOut();
    router.replace("/auth");
  };

  if (user && consent === "needed") {
    return (
      <ConsentScreen
        uid={user.uid}
        onAccepted={() => { consentConfirmedFor = user.uid; setConsent("ok"); }}
        onSignOut={handleSignOut}
      />
    );
  }

  if (loading || !user || consent === "checking") {
    return (
      <div className="min-h-screen bg-forest-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest-400 to-forest-700 flex items-center justify-center shadow-xl">
            <Heart size={20} className="text-white" />
          </div>
          <div className="w-5 h-5 border-2 border-forest-500/30 border-t-forest-400 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const displayName = user.displayName ?? user.email ?? "User";
  const email = user.email ?? "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex h-screen bg-forest-950 overflow-hidden">
      {/* ── Desktop Sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-veil/5 glass flex-shrink-0">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-veil/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center shadow-lg shadow-forest-900/50">
              <Heart size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-clay text-base tracking-tight">Care4Me</h1>
              <p className="text-xs font-body text-clay/30">AI Health Companion</p>
            </div>
            <ThemeToggle className="ml-auto" />
          </div>
        </div>

        {/* User Card */}
        <div className="mx-4 mt-4 p-4 rounded-2xl bg-forest-900/40 border border-forest-700/20">
          <div className="flex items-center gap-3">
            {user.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.photoURL} alt={displayName} referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-gold/20" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold/40 to-amber-700/40 border border-gold/20 flex items-center justify-center font-display font-bold text-gold text-sm">
                {initial}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-body font-semibold text-clay text-sm truncate">{displayName}</p>
              <p className="text-xs font-body text-clay/40 truncate">{email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 bg-forest-800/40 rounded-xl px-3 py-2">
            <Activity size={12} className="text-forest-400" />
            <span className="text-xs font-body text-forest-300">Signed in</span>
            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-forest-400" />
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 mt-2">
          {NAV.map(({ href, icon: Icon, label, sub }) => {
            const active = path.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${
                  active
                    ? "bg-forest-600/30 border border-forest-500/30 shadow-lg shadow-forest-900/30"
                    : "hover:bg-veil/4 border border-transparent"
                }`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                  active ? "bg-forest-500 shadow-lg shadow-forest-900/50" : "bg-veil/5 group-hover:bg-veil/8"
                }`}>
                  <Icon size={17} className={active ? "text-white" : "text-clay/50 group-hover:text-clay/70"} />
                </div>
                <div>
                  <p className={`text-sm font-body font-medium ${active ? "text-clay" : "text-clay/60 group-hover:text-clay/80"}`}>{label}</p>
                  <p className="text-xs font-body text-clay/30">{sub}</p>
                </div>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-forest-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-veil/5 space-y-1">
          <button onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-clay/40 hover:text-red-400 hover:bg-red-950/20 transition-all text-sm font-body">
            <LogOut size={16} />
            Sign out
          </button>
          <p className="text-center text-xs font-body text-clay/20 mt-2 leading-relaxed px-2">
            Not a doctor. Always consult a healthcare professional.
          </p>
          <div className="flex justify-center gap-4 pt-1 text-xs font-body text-clay/25">
            <Link href="/privacy" className="hover:text-clay/50 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-clay/50 transition-colors">Terms</Link>
          </div>
        </div>
      </aside>

      {/* ── Mobile Top Bar ──────────────────────────────────────────── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3.5 glass border-b border-veil/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-forest-600 flex items-center justify-center">
            <Heart size={14} className="text-white" />
          </div>
          <span className="font-display font-bold text-clay">Care4Me</span>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button onClick={() => setOpen(true)} className="p-2 text-clay/60">
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 glass border-r border-veil/5 flex flex-col p-4 pt-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-forest-600 flex items-center justify-center">
                  <Heart size={14} className="text-white" />
                </div>
                <span className="font-display font-bold text-clay">Care4Me</span>
              </div>
              <button onClick={() => setOpen(false)} className="p-2 text-clay/50"><X size={20} /></button>
            </div>
            <nav className="space-y-1">
              {NAV.map(({ href, icon: Icon, label }) => {
                const active = path.startsWith(href);
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? "bg-forest-600/30 border border-forest-500/30 text-clay" : "text-clay/60 hover:bg-veil/5"}`}>
                    <Icon size={18} />
                    <span className="font-body font-medium text-sm">{label}</span>
                  </Link>
                );
              })}
            </nav>
            <button onClick={handleSignOut}
              className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl text-clay/40 hover:text-red-400 hover:bg-red-950/20 transition-all text-sm font-body">
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* ── Page Content ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden lg:pt-0 pt-14">
        <FollowUpCard uid={user.uid} />
        {children}
      </div>

      {/* ── Mobile Bottom Nav ────────────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-veil/5 flex justify-around px-2 py-2 z-40">
        {MOBILE_NAV.map(({ href, icon: Icon, label }) => {
          const active = path.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex flex-col items-center gap-1 px-5 py-2 rounded-xl transition-all ${active ? "text-forest-400" : "text-clay/30"}`}>
              <Icon size={21} />
              <span className="text-xs font-body">{label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// AppLayout remounts per page; only check Firestore once per session per user.
let followUpCheckedFor: string | null = null;

function FollowUpCard({ uid }: { uid: string }) {
  const router = useRouter();
  const [followUp, setFollowUp] = useState<FollowUp | null>(null);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    if (followUpCheckedFor === uid) return;
    followUpCheckedFor = uid;
    getDueFollowUps(uid, new Date())
      .then(list => setFollowUp(pickFollowUpToShow(list, new Date())))
      .catch(console.error);
  }, [uid]);

  if (thanks) {
    return (
      <div className="mx-4 mt-3 px-4 py-3 rounded-2xl bg-forest-900/40 border border-forest-500/30 text-sm font-body text-forest-300">
        Glad you&apos;re feeling better. Keep resting and drinking water.
      </div>
    );
  }
  if (!followUp) return null;

  const answer = (status: Exclude<FollowUpStatus, "pending">) => {
    const fu = followUp;
    setFollowUp(null);
    const saved = respondToFollowUp(uid, fu.id, status).catch(console.error);
    if (status === "better") {
      setThanks(true);
      setTimeout(() => setThanks(false), 3000);
    } else if (status === "same" || status === "worse") {
      saved.then(() => router.push(`/chat?followUp=${encodeURIComponent(fu.id)}`));
    }
  };

  return (
    <div className="mx-4 mt-3 glass border border-forest-500/25 rounded-2xl p-4 flex-shrink-0">
      <div className="flex items-start gap-3">
        <HeartPulse size={18} className="text-forest-400 flex-shrink-0 mt-0.5" />
        <p className="flex-1 text-sm font-body text-clay/80 leading-relaxed">{followUpPrompt(followUp, new Date())}</p>
        <button onClick={() => answer("dismissed")} aria-label="Dismiss check-in" className="p-1 text-clay/30 hover:text-clay/60">
          <X size={14} />
        </button>
      </div>
      <div className="flex gap-2 mt-3 pl-8">
        <button onClick={() => answer("better")}
          className="flex-1 py-2 rounded-xl text-xs font-body font-semibold bg-forest-500 hover:bg-forest-400 text-white transition-colors">Better</button>
        <button onClick={() => answer("same")}
          className="flex-1 py-2 rounded-xl text-xs font-body font-semibold glass border border-veil/10 text-clay/70 hover:text-clay transition-colors">About the same</button>
        <button onClick={() => answer("worse")}
          className="flex-1 py-2 rounded-xl text-xs font-body font-semibold bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-colors">Worse</button>
      </div>
    </div>
  );
}

function ConsentScreen({ uid, onAccepted, onSignOut }: {
  uid: string;
  onAccepted: () => void;
  onSignOut: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const accept = async () => {
    setSaving(true);
    setError("");
    try {
      await recordConsent(uid);
      onAccepted();
    } catch {
      setError("Couldn't save your consent. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const points = [
    "Your health profile and symptom chats are stored securely in Google Firebase, visible only to you.",
    "To assess symptoms, your messages and medical profile are sent to an AI provider (Anthropic, Google or OpenAI), which may be outside Nigeria. Your name, email and phone are never sent.",
    "Your location never leaves your device, and nothing you say is recorded as audio.",
    "You can download or permanently delete all your data at any time from your Profile.",
  ];

  return (
    <div className="min-h-screen bg-forest-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg glass border border-veil/8 rounded-3xl p-7">
        <div className="w-11 h-11 rounded-xl bg-forest-600/30 border border-forest-500/30 flex items-center justify-center mb-4">
          <Shield size={20} className="text-forest-400" />
        </div>
        <h1 className="font-display font-semibold text-clay text-xl mb-1">Before you continue</h1>
        <p className="text-sm font-body text-clay/50 mb-5">Here is how Care4Me handles your health information.</p>

        <ul className="space-y-3 mb-6">
          {points.map(p => (
            <li key={p} className="flex gap-3 text-sm font-body text-clay/70 leading-relaxed">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-forest-400 flex-shrink-0" />
              {p}
            </li>
          ))}
        </ul>

        <ConsentCheckbox checked={checked} onChange={setChecked} />

        {error && <p className="mt-3 text-sm font-body text-red-400">{error}</p>}

        <button onClick={accept} disabled={!checked || saving}
          className={`w-full mt-5 py-3.5 rounded-2xl font-body font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            !checked || saving
              ? "glass border border-veil/5 text-clay/25 cursor-not-allowed"
              : "bg-gradient-to-r from-forest-500 to-forest-600 hover:from-forest-400 hover:to-forest-500 text-white shadow-xl shadow-forest-900/50"
          }`}>
          {saving ? <><Loader2 size={16} className="animate-spin" />Saving...</> : "I agree, continue"}
        </button>
        <button onClick={onSignOut}
          className="w-full mt-3 py-2 text-xs font-body text-clay/40 hover:text-clay/70 transition-colors">
          No thanks, sign me out
        </button>
      </div>
    </div>
  );
}
