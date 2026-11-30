"use client";
import AppLayout from "@/components/layout/AppLayout";
import Link from "next/link";
import { useState, useEffect } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import { Save, Plus, X, Shield, User, Activity, ChevronDown, Loader2, Download, Trash2, Database, Phone, CreditCard, FileDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile, saveUserProfile, exportUserData, deleteAllUserData } from "@/lib/firebase/db";
import { hasPasswordLogin, reauthenticate, deleteAccount } from "@/lib/firebase/auth";
import { STATES, zoneForState } from "@/lib/nigeria";
import { ageFromDob } from "@/lib/profile";
import { downloadProfilePdf } from "@/lib/pdf/profilePdf";
import type { UserProfile, Genotype, SmokingStatus, AlcoholUse } from "@/types";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const GENOTYPES: Genotype[] = ["AA","AS","AC","SS","SC"];
const SMOKING: SmokingStatus[] = ["never","former","current"];
const ALCOHOL: AlcoholUse[] = ["none","occasional","regular"];
const CONDITIONS_LIST = ["Malaria","Typhoid fever","Hypertension","Diabetes","Sickle cell disease","Tuberculosis","Peptic ulcer","Fibroids","Asthma"];

interface ProfileForm {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  age: string;
  gender: string;
  bloodGroup: string;
  genotype: string;
  state: string;
  geopoliticalZone: string;
  heightCm: string;
  weightKg: string;
  isPregnant: boolean;
  pregnancyWeeks: string;
  conditions: string[];
  allergies: string[];
  medications: string[];
  pastSurgeries: string[];
  familyHistory: string[];
  smoking: string;
  alcohol: string;
  emergencyName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  insuranceProvider: string;
  insuranceNumber: string;
  preferredHospital: string;
}

const EMPTY_FORM: ProfileForm = {
  fullName: "", phone: "", dateOfBirth: "", age: "", gender: "", bloodGroup: "", genotype: "",
  state: "", geopoliticalZone: "", heightCm: "", weightKg: "",
  isPregnant: false, pregnancyWeeks: "",
  conditions: [], allergies: [], medications: [], pastSurgeries: [], familyHistory: [],
  smoking: "", alcohol: "",
  emergencyName: "", emergencyRelationship: "", emergencyPhone: "",
  insuranceProvider: "", insuranceNumber: "", preferredHospital: "",
};

function profileToForm(p: UserProfile): ProfileForm {
  return {
    fullName: p.fullName ?? "", phone: p.phone ?? "", dateOfBirth: p.dateOfBirth ?? "", age: p.age ?? "",
    gender: p.gender ?? "", bloodGroup: p.bloodGroup ?? "", genotype: p.genotype ?? "",
    state: p.state ?? "", geopoliticalZone: p.geopoliticalZone ?? "", heightCm: p.heightCm ?? "", weightKg: p.weightKg ?? "",
    isPregnant: p.isPregnant ?? false, pregnancyWeeks: p.pregnancyWeeks ?? "",
    conditions: p.conditions ?? [], allergies: p.allergies ?? [], medications: p.medications ?? [],
    pastSurgeries: p.pastSurgeries ?? [], familyHistory: p.familyHistory ?? [],
    smoking: p.smoking ?? "", alcohol: p.alcohol ?? "",
    emergencyName: p.emergencyContact?.name ?? "", emergencyRelationship: p.emergencyContact?.relationship ?? "",
    emergencyPhone: p.emergencyContact?.phone ?? "",
    insuranceProvider: p.insuranceProvider ?? "", insuranceNumber: p.insuranceNumber ?? "",
    preferredHospital: p.preferredHospital ?? "",
  };
}

function formToProfile(uid: string, email: string, form: ProfileForm, tipsRead: string[]): UserProfile {
  const dobAge = ageFromDob(form.dateOfBirth);
  return {
    uid, email, tipsRead,
    fullName: form.fullName, phone: form.phone,
    dateOfBirth: form.dateOfBirth,
    age: dobAge !== undefined ? String(dobAge) : form.age,
    gender: form.gender, bloodGroup: form.bloodGroup,
    ...(form.genotype ? { genotype: form.genotype as Genotype } : {}),
    state: form.state,
    geopoliticalZone: zoneForState(form.state) ?? form.geopoliticalZone,
    heightCm: form.heightCm, weightKg: form.weightKg,
    isPregnant: form.isPregnant, pregnancyWeeks: form.pregnancyWeeks,
    conditions: form.conditions, allergies: form.allergies, medications: form.medications,
    pastSurgeries: form.pastSurgeries, familyHistory: form.familyHistory,
    ...(form.smoking ? { smoking: form.smoking as SmokingStatus } : {}),
    ...(form.alcohol ? { alcohol: form.alcohol as AlcoholUse } : {}),
    emergencyContact: { name: form.emergencyName, relationship: form.emergencyRelationship, phone: form.emergencyPhone },
    insuranceProvider: form.insuranceProvider, insuranceNumber: form.insuranceNumber,
    preferredHospital: form.preferredHospital,
  };
}

function completionPct(form: ProfileForm): number {
  const checks = [
    !!form.fullName,
    !!(form.dateOfBirth || form.age),
    !!form.gender,
    !!form.bloodGroup,
    !!form.genotype,
    !!form.state,
    form.conditions.length > 0,
    !!(form.emergencyName && form.emergencyPhone),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function Tag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1.5 bg-forest-900/60 border border-forest-600/30 text-forest-300 text-xs font-body px-2.5 py-1.5 rounded-xl">
      {label}
      <button onClick={onRemove} className="text-forest-500 hover:text-red-400 transition-colors">
        <X size={11} />
      </button>
    </span>
  );
}

function TagInput({ label, values, onChange, placeholder, suggestions = [] }: {
  label: string; values: string[]; onChange: (v: string[]) => void;
  placeholder: string; suggestions?: string[];
}) {
  const [inp, setInp] = useState("");
  const [showSugg, setShowSugg] = useState(false);
  const add = (v: string) => { const t = v.trim(); if (t && !values.includes(t)) onChange([...values, t]); setInp(""); setShowSugg(false); };
  const filtered = suggestions.filter(s => !values.includes(s) && s.toLowerCase().includes(inp.toLowerCase())).slice(0, 5);

  return (
    <div className="relative">
      <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">{label}</label>
      <div className="glass border border-veil/8 focus-within:border-forest-500/40 rounded-2xl p-3 transition-all min-h-[52px]">
        <div className="flex flex-wrap gap-2 mb-2">
          {values.map(v => <Tag key={v} label={v} onRemove={() => onChange(values.filter(x => x !== v))} />)}
        </div>
        <input value={inp}
          onChange={e => { setInp(e.target.value); setShowSugg(true); }}
          onFocus={() => setShowSugg(true)}
          onBlur={() => setTimeout(() => setShowSugg(false), 150)}
          onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(inp); } }}
          placeholder={values.length === 0 ? placeholder : "Add more..."}
          className="bg-transparent text-sm font-body text-clay placeholder-clay/25 outline-none w-full"
        />
      </div>
      {showSugg && filtered.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 glass border border-veil/10 rounded-xl overflow-hidden z-10">
          {filtered.map(s => (
            <button key={s} onMouseDown={() => add(s)}
              className="w-full text-left px-4 py-2.5 text-sm font-body text-clay/70 hover:bg-veil/5 hover:text-clay flex items-center gap-2 transition-colors">
              <Plus size={12} className="text-forest-400" />{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextField({ label, value, onChange, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full glass border border-veil/8 focus:border-forest-500/40 rounded-2xl px-4 py-3 text-sm font-body text-clay bg-transparent outline-none transition-all placeholder-clay/25" />
    </div>
  );
}

function Select({ label, value, onChange, options, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  options: string[]; placeholder: string;
}) {
  return (
    <div>
      <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)}
          className="w-full glass border border-veil/8 focus:border-forest-500/40 rounded-2xl px-4 py-3 text-sm font-body text-clay bg-transparent outline-none appearance-none cursor-pointer transition-all">
          <option value="" className="bg-forest-950">{placeholder}</option>
          {options.map(o => <option key={o} value={o} className="bg-forest-950">{o}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-clay/30 pointer-events-none" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [tipsRead, setTipsRead] = useState<string[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid)
      .then(profile => {
        if (profile) {
          setForm(profileToForm(profile));
          setTipsRead(profile.tipsRead ?? []);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingProfile(false));
  }, [user]);

  const f = (key: keyof ProfileForm) => (v: string) => setForm(x => ({ ...x, [key]: v }));

  const save = async () => {
    if (!user) return;
    setSaving(true);
    setError("");
    try {
      await saveUserProfile(formToProfile(user.uid, user.email ?? "", form, tipsRead));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const downloadPdf = async () => {
    if (!user) return;
    setPdfBusy(true);
    setError("");
    try {
      await downloadProfilePdf(formToProfile(user.uid, user.email ?? "", form, tipsRead));
    } catch (e) {
      console.error(e);
      setError("Couldn't create the PDF. Please try again.");
    } finally {
      setPdfBusy(false);
    }
  };

  const pct = completionPct(form);

  if (loadingProfile) {
    return (
      <AppLayout>
        <div className="h-full flex items-center justify-center">
          <Loader2 size={24} className="text-forest-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="h-full overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 lg:px-6 py-6 pb-28 lg:pb-8">

          {/* Header */}
          <div className="mb-7">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold/20 to-amber-700/20 border border-gold/20 flex items-center justify-center">
                <User size={20} className="text-gold" />
              </div>
              <div>
                <h1 className="font-display font-semibold text-clay text-xl">Health Profile</h1>
                <p className="text-xs font-body text-clay/30">Personalizes your AI triage and health tips</p>
              </div>
            </div>

            <div className="flex items-start gap-3 glass border border-forest-500/15 rounded-2xl p-4">
              <Shield size={16} className="text-forest-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs font-body text-clay/40 leading-relaxed">
                Your profile is encrypted in transit and at rest, and only you can access it. To personalise triage, the clinical fields below (not your name) are sent with your messages to our AI provider. You can download or delete everything at any time. See our <Link href="/privacy" className="text-forest-400 underline">Privacy Policy</Link>.
              </p>
            </div>
          </div>

          {/* Completion bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-clay/30">Profile completion</span>
              <span className="text-xs font-mono text-forest-400">{pct}%</span>
            </div>
            <div className="h-1.5 bg-veil/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-forest-500 to-forest-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm font-body text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-5">
            {/* Personal info */}
            <div className="glass border border-veil/8 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-5">
                <Activity size={14} className="text-forest-400" />
                <h2 className="text-xs font-mono text-clay/40 uppercase tracking-widest">Personal Information</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Full Name</label>
                  <input value={form.fullName} onChange={e => setForm(x => ({ ...x, fullName: e.target.value }))}
                    className="w-full glass border border-veil/8 focus:border-forest-500/40 rounded-2xl px-4 py-3 text-sm font-body text-clay bg-transparent outline-none transition-all placeholder-clay/25"
                    placeholder="Your full name" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <TextField label="Date of Birth" type="date" value={form.dateOfBirth} onChange={f("dateOfBirth")} />
                  <TextField label="Phone" type="tel" value={form.phone} onChange={f("phone")} placeholder="e.g. 0803 123 4567" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Age{form.dateOfBirth ? " (from DOB)" : ""}</label>
                    <input type="number" value={ageFromDob(form.dateOfBirth)?.toString() ?? form.age} disabled={!!form.dateOfBirth} onChange={e => setForm(x => ({ ...x, age: e.target.value }))} min={0} max={120}
                      className="w-full glass border border-veil/8 focus:border-forest-500/40 rounded-2xl px-4 py-3 text-sm font-body text-clay bg-transparent outline-none transition-all"
                      placeholder="e.g. 32" />
                  </div>
                  <Select label="Gender" value={form.gender} onChange={f("gender")} options={["male","female","other"]} placeholder="Select" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Select label="Blood Group" value={form.bloodGroup} onChange={f("bloodGroup")} options={BLOOD_GROUPS} placeholder="Unknown" />
                  <Select label="Genotype" value={form.genotype} onChange={f("genotype")} options={GENOTYPES} placeholder="Unknown" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Select label="State" value={form.state} onChange={f("state")} options={STATES} placeholder="Select state" />
                  <div>
                    <label className="block text-xs font-mono text-clay/40 uppercase tracking-widest mb-2">Region</label>
                    <p className="px-4 py-3 text-sm font-body text-clay/50">{zoneForState(form.state) ?? (form.geopoliticalZone || "Set from state")}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <TextField label="Height (cm)" type="number" value={form.heightCm} onChange={f("heightCm")} placeholder="e.g. 170" />
                  <TextField label="Weight (kg)" type="number" value={form.weightKg} onChange={f("weightKg")} placeholder="e.g. 68" />
                </div>

                {form.gender === "female" && (
                  <div className="border-t border-veil/5 pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-body text-clay/60">Currently Pregnant</label>
                      <button onClick={() => setForm(x => ({ ...x, isPregnant: !x.isPregnant }))}
                        className={`relative w-12 h-6 rounded-full transition-all ${form.isPregnant ? "bg-forest-500" : "bg-veil/10"}`}>
                        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.isPregnant ? "left-6" : "left-0.5"}`} />
                      </button>
                    </div>
                    {form.isPregnant && (
                      <input type="number" value={form.pregnancyWeeks}
                        onChange={e => setForm(x => ({ ...x, pregnancyWeeks: e.target.value }))}
                        placeholder="Weeks pregnant (e.g. 28)" min={1} max={42}
                        className="w-full bg-forest-900/30 border border-forest-500/20 rounded-2xl px-4 py-3 text-sm font-body text-clay outline-none placeholder-clay/30"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Medical history */}
            <div className="glass border border-veil/8 rounded-2xl p-5 space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <Shield size={14} className="text-forest-400" />
                <h2 className="text-xs font-mono text-clay/40 uppercase tracking-widest">Medical History</h2>
              </div>
              <TagInput label="Chronic Conditions" values={form.conditions}
                onChange={v => setForm(x => ({ ...x, conditions: v }))}
                placeholder="e.g. Malaria, Hypertension..." suggestions={CONDITIONS_LIST} />
              <TagInput label="Known Allergies" values={form.allergies}
                onChange={v => setForm(x => ({ ...x, allergies: v }))}
                placeholder="e.g. Penicillin, Peanuts..." />
              <TagInput label="Current Medications" values={form.medications}
                onChange={v => setForm(x => ({ ...x, medications: v }))}
                placeholder="e.g. Amlodipine, Metformin..." />
              <TagInput label="Past Surgeries" values={form.pastSurgeries}
                onChange={v => setForm(x => ({ ...x, pastSurgeries: v }))}
                placeholder="e.g. Appendectomy, C-section..." />
              <TagInput label="Family History" values={form.familyHistory}
                onChange={v => setForm(x => ({ ...x, familyHistory: v }))}
                placeholder="e.g. Diabetes (mother), Sickle cell..." suggestions={CONDITIONS_LIST} />
              <div className="grid grid-cols-2 gap-4">
                <Select label="Smoking" value={form.smoking} onChange={f("smoking")} options={SMOKING} placeholder="Select" />
                <Select label="Alcohol" value={form.alcohol} onChange={f("alcohol")} options={ALCOHOL} placeholder="Select" />
              </div>
            </div>

            {/* Emergency contact */}
            <div className="glass border border-veil/8 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Phone size={14} className="text-forest-400" />
                <h2 className="text-xs font-mono text-clay/40 uppercase tracking-widest">Emergency Contact</h2>
              </div>
              <TextField label="Name" value={form.emergencyName} onChange={f("emergencyName")} placeholder="Who should we contact?" />
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Relationship" value={form.emergencyRelationship} onChange={f("emergencyRelationship")} placeholder="e.g. Sister" />
                <TextField label="Phone" type="tel" value={form.emergencyPhone} onChange={f("emergencyPhone")} placeholder="e.g. 0803 123 4567" />
              </div>
            </div>

            {/* Insurance & care */}
            <div className="glass border border-veil/8 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard size={14} className="text-forest-400" />
                <h2 className="text-xs font-mono text-clay/40 uppercase tracking-widest">Insurance &amp; Care</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="NHIA / HMO" value={form.insuranceProvider} onChange={f("insuranceProvider")} placeholder="e.g. NHIA, Hygeia" />
                <TextField label="Member Number" value={form.insuranceNumber} onChange={f("insuranceNumber")} placeholder="Your ID number" />
              </div>
              <TextField label="Preferred Hospital / Doctor" value={form.preferredHospital} onChange={f("preferredHospital")} placeholder="e.g. LUTH, Dr. Bello" />
            </div>

            {/* Save + PDF */}
            <div className="flex gap-3">
            <button onClick={save} disabled={saving}
              className={`flex-1 py-4 rounded-2xl font-body font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                saved ? "bg-forest-600/30 border border-forest-500/40 text-forest-400"
                : saving ? "glass border border-veil/8 text-clay/30 cursor-not-allowed"
                : "bg-gradient-to-r from-forest-500 to-forest-600 hover:from-forest-400 hover:to-forest-500 text-white shadow-xl shadow-forest-900/50"
              }`}>
              {saving ? (
                <><Loader2 size={16} className="animate-spin" />Saving...</>
              ) : saved ? (
                <><div className="w-4 h-4 rounded-full bg-forest-400 flex items-center justify-center text-white text-xs">✓</div>Profile saved!</>
              ) : (
                <><Save size={16} />Save Health Profile</>
              )}
            </button>
            <button onClick={downloadPdf} disabled={pdfBusy} title="Download your profile as a PDF"
              className="px-5 py-4 rounded-2xl glass border border-veil/10 hover:border-forest-500/40 text-clay/70 hover:text-clay font-body font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50">
              {pdfBusy ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
              <span className="hidden sm:inline">Download PDF</span>
            </button>
            </div>

            <p className="text-center text-xs font-body text-clay/20 pb-2">
              Your profile is used only to personalize your Care4Me experience.
            </p>

            {user && <YourData user={user} />}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function YourData({ user }: { user: FirebaseUser }) {
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const needsPassword = hasPasswordLogin(user);

  const download = async () => {
    setExporting(true);
    setError("");
    try {
      const data = await exportUserData(user.uid);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `care4me-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Couldn't prepare your download. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    setError("");
    try {
      await reauthenticate(needsPassword ? password : undefined);
      await deleteAllUserData(user.uid);
      await deleteAccount();
      // Auth state change sends the user back to /auth.
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? "";
      setError(
        code === "auth/wrong-password" || code === "auth/invalid-credential" ? "Incorrect password."
        : code === "auth/popup-closed-by-user" ? "Confirmation was cancelled."
        : "Couldn't finish deleting your account. Please try again."
      );
      setDeleting(false);
    }
  };

  return (
    <div className="glass border border-veil/8 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Database size={14} className="text-forest-400" />
        <h2 className="text-xs font-mono text-clay/40 uppercase tracking-widest">Your data</h2>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm font-body text-red-400">{error}</div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-body text-clay/80">Download my data</p>
          <p className="text-xs font-body text-clay/35 mt-0.5">Your profile and every conversation, as a JSON file.</p>
        </div>
        <button onClick={download} disabled={exporting}
          className="flex-shrink-0 flex items-center gap-2 glass border border-veil/10 hover:border-forest-500/40 rounded-xl px-3.5 py-2 text-xs font-body text-clay/70 hover:text-clay transition-all disabled:opacity-40">
          {exporting ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
          Download
        </button>
      </div>

      <div className="border-t border-veil/5 pt-4">
        {!confirming ? (
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-body text-clay/80">Delete my account</p>
              <p className="text-xs font-body text-clay/35 mt-0.5">Permanently removes your profile, all conversations and your login.</p>
            </div>
            <button onClick={() => { setConfirming(true); setError(""); }}
              className="flex-shrink-0 flex items-center gap-2 border border-red-500/30 hover:bg-red-500/10 rounded-xl px-3.5 py-2 text-xs font-body text-red-400 transition-all">
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-4 space-y-3">
            <p className="text-sm font-body text-clay/80">
              This permanently deletes your health profile, every conversation and your account. It cannot be undone.
              Consider downloading your data first.
            </p>
            {needsPassword && (
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password to confirm"
                className="w-full bg-veil/4 border border-veil/10 focus:border-red-500/40 rounded-xl px-4 py-2.5 text-sm font-body text-clay placeholder-clay/25 outline-none" />
            )}
            <div className="flex gap-2">
              <button onClick={() => { setConfirming(false); setPassword(""); setError(""); }} disabled={deleting}
                className="flex-1 glass border border-veil/10 rounded-xl py-2.5 text-xs font-body text-clay/60 hover:text-clay transition-all">
                Cancel
              </button>
              <button onClick={remove} disabled={deleting || (needsPassword && !password)}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600/80 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl py-2.5 text-xs font-body font-semibold text-white transition-all">
                {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                {needsPassword ? "Permanently delete" : "Confirm with Google & delete"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
