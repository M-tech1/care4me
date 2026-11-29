"use client";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Eye, EyeOff, ArrowRight, Shield, Lock } from "lucide-react";
import { signIn, signUp, signInWithGoogle } from "@/lib/firebase/auth";
import { recordConsent } from "@/lib/firebase/db";
import ConsentCheckbox from "@/components/ConsentCheckbox";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", phone: "" });
  const router = useRouter();

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    setForm(x => ({ ...x, [k]: e.target.value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(form.email, form.password);
      } else {
        const cred = await signUp(form.email, form.password);
        await recordConsent(cred.user.uid, {
          fullName: form.fullName.trim(),
          email: form.email,
          ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
        });
      }
      router.push("/chat");
    } catch (err: unknown) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      router.push("/chat");
    } catch (err: unknown) {
      setError(friendlyError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-950 flex items-center justify-center px-4 py-12">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-forest-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-forest-400 to-forest-700 flex items-center justify-center shadow-2xl shadow-forest-900/60">
              <Heart size={28} className="text-white" />
            </div>
            <span className="font-display font-bold text-clay text-xl tracking-tight">Care4Me</span>
          </Link>
          <h1 className="font-body text-clay/50 text-sm mt-2">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
        </div>

        {/* Toggle */}
        <div className="flex glass border border-veil/8 rounded-2xl p-1 mb-6">
          {(["login", "register"] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-body font-medium transition-all ${
                mode === m ? "bg-forest-600/40 border border-forest-500/30 text-clay shadow-lg" : "text-clay/40 hover:text-clay/60"
              }`}>
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {/* Google button */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || loading}
          className="w-full glass border border-veil/8 hover:border-veil/16 rounded-2xl py-3.5 flex items-center justify-center gap-3 text-sm font-body font-medium text-clay/70 hover:text-clay transition-all mb-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {googleLoading ? (
            <div className="w-4 h-4 border-2 border-clay/30 border-t-clay/70 rounded-full animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-veil/8" />
          <span className="text-xs font-body text-clay/25">or</span>
          <div className="flex-1 h-px bg-veil/8" />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm font-body text-red-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={submit} className="glass border border-veil/8 rounded-3xl p-7 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Full Name</label>
              <input value={form.fullName} onChange={f("fullName")} required
                placeholder="e.g. Amaka Okonkwo"
                className="w-full bg-veil/4 border border-veil/8 focus:border-forest-500/50 rounded-2xl px-4 py-3 text-sm font-body text-clay placeholder-clay/25 outline-none transition-all" />
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Email Address</label>
            <input type="email" value={form.email} onChange={f("email")} required
              placeholder="you@email.com"
              className="w-full bg-veil/4 border border-veil/8 focus:border-forest-500/50 rounded-2xl px-4 py-3 text-sm font-body text-clay placeholder-clay/25 outline-none transition-all" />
          </div>

          <div>
            <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Password</label>
            <div className="relative">
              <input type={showPass ? "text" : "password"} value={form.password} onChange={f("password")} required
                placeholder="Min. 8 characters"
                className="w-full bg-veil/4 border border-veil/8 focus:border-forest-500/50 rounded-2xl px-4 py-3 pr-12 text-sm font-body text-clay placeholder-clay/25 outline-none transition-all" />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-clay/30 hover:text-clay/60 transition-colors">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Phone (Optional)</label>
                <input value={form.phone} onChange={f("phone")}
                  placeholder="+2348012345678"
                  className="w-full bg-veil/4 border border-veil/8 focus:border-forest-500/50 rounded-2xl px-4 py-3 text-sm font-body text-clay placeholder-clay/25 outline-none transition-all" />
              </div>

              <ConsentCheckbox checked={consent} onChange={setConsent} />
            </>
          )}

          <button type="submit"
            disabled={loading || googleLoading || (mode === "register" && !consent)}
            className={`w-full py-4 rounded-2xl font-body font-semibold text-sm flex items-center justify-center gap-2 transition-all mt-2 ${
              loading || googleLoading || (mode === "register" && !consent)
                ? "glass border border-veil/5 text-clay/20 cursor-not-allowed"
                : "bg-gradient-to-r from-forest-500 to-forest-600 hover:from-forest-400 hover:to-forest-500 text-white shadow-xl shadow-forest-900/50"
            }`}>
            {loading ? (
              <><div className="w-4 h-4 border-2 border-veil/30 border-t-white rounded-full animate-spin" />Please wait...</>
            ) : (
              <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        {/* Trust signals */}
        <div className="flex items-center justify-center gap-6 mt-6">
          {[
            { icon: Lock, text: "Encrypted at rest & in transit" },
            { icon: Shield, text: "NDPA 2023 aligned" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 text-clay/25">
              <Icon size={11} />
              <span className="text-xs font-body">{text}</span>
            </div>
          ))}
        </div>

        <p className="text-center text-xs font-body text-clay/20 mt-8 leading-relaxed px-4">
          Care4Me is not a doctor. Always consult a qualified healthcare professional for medical decisions.
        </p>
        <div className="flex justify-center gap-5 mt-3 text-xs font-body text-clay/30">
          <Link href="/privacy" className="hover:text-clay/60 transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-clay/60 transition-colors">Terms of Use</Link>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

function friendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  const map: Record<string, string> = {
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/email-already-in-use": "An account already exists with this email.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/network-request-failed": "Network error. Check your connection.",
  };
  return map[code] ?? "Something went wrong. Please try again.";
}
