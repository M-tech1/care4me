"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Heart, MessageCircle, Lightbulb, User, LogOut, Menu, X, Activity, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/firebase/auth";

const NAV = [
  { href: "/chat",       icon: MessageCircle, label: "AI Chat",      sub: "Triage assistant"   },
  { href: "/tips",       icon: Lightbulb,     label: "Health Tips",  sub: "Personalized"       },
  { href: "/facilities", icon: MapPin,        label: "Facilities",   sub: "Find nearby care"   },
  { href: "/profile",    icon: User,          label: "My Profile",   sub: "Medical history"    },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth");
    }
  }, [user, loading, router]);

  if (loading || !user) {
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

  const handleSignOut = async () => {
    await signOut();
    router.replace("/auth");
  };

  return (
    <div className="flex h-screen bg-forest-950 overflow-hidden">
      {/* ── Desktop Sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-white/5 glass flex-shrink-0">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center shadow-lg shadow-forest-900/50">
              <Heart size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-clay text-base tracking-tight">Care4Me</h1>
              <p className="text-xs font-body text-clay/30">AI Health Companion</p>
            </div>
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
                    : "hover:bg-white/4 border border-transparent"
                }`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                  active ? "bg-forest-500 shadow-lg shadow-forest-900/50" : "bg-white/5 group-hover:bg-white/8"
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
        <div className="p-4 border-t border-white/5 space-y-1">
          <button onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-clay/40 hover:text-red-400 hover:bg-red-950/20 transition-all text-sm font-body">
            <LogOut size={16} />
            Sign out
          </button>
          <p className="text-center text-xs font-body text-clay/20 mt-2 leading-relaxed px-2">
            Not a doctor. Always consult a healthcare professional.
          </p>
        </div>
      </aside>

      {/* ── Mobile Top Bar ──────────────────────────────────────────── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3.5 glass border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-forest-600 flex items-center justify-center">
            <Heart size={14} className="text-white" />
          </div>
          <span className="font-display font-bold text-clay">Care4Me</span>
        </div>
        <button onClick={() => setOpen(true)} className="p-2 text-clay/60">
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 glass border-r border-white/5 flex flex-col p-4 pt-6">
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
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? "bg-forest-600/30 border border-forest-500/30 text-clay" : "text-clay/60 hover:bg-white/5"}`}>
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
        {children}
      </div>

      {/* ── Mobile Bottom Nav ────────────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 flex justify-around px-2 py-2 z-40">
        {NAV.map(({ href, icon: Icon, label }) => {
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
