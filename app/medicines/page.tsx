"use client";
import AppLayout from "@/components/layout/AppLayout";
import { useState } from "react";
import { Pill, MessageSquare, Search, AlertTriangle, CheckCircle, Flag, ExternalLink } from "lucide-react";
import { MAS_STEPS, MAS_SHORT_CODE, GREENBOOK_URL, NAFDAC_URL, RED_FLAGS, medicineVerdict } from "@/lib/health/medicines";

function Card({ icon: Icon, title, children }: { icon: typeof Pill; title: string; children: React.ReactNode }) {
  return (
    <section className="glass border border-veil/8 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={15} className="text-forest-400" />
        <h2 className="text-xs font-mono text-clay/50 uppercase tracking-widest">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-forest-400 underline underline-offset-2 hover:text-forest-300">
      {children}<ExternalLink size={11} />
    </a>
  );
}

export default function MedicinesPage() {
  const [checked, setChecked] = useState<string[]>([]);
  const verdict = medicineVerdict(checked);

  const toggle = (id: string) =>
    setChecked(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  return (
    <AppLayout>
      <div className="h-full overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 lg:px-6 py-6 pb-28 lg:pb-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-forest-600/30 border border-forest-500/30 flex items-center justify-center">
              <Pill size={20} className="text-forest-400" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-clay text-xl">Medicine Check</h1>
              <p className="text-xs font-body text-clay/40">Spot fake or substandard drugs before you take them</p>
            </div>
          </div>

          <Card icon={MessageSquare} title="1 · Scratch-code check (NAFDAC MAS)">
            <ol className="space-y-2">
              {MAS_STEPS.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm font-body text-clay/70 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-forest-500/20 text-forest-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <a href={`sms:${MAS_SHORT_CODE}`}
              className="mt-4 inline-flex items-center gap-2 bg-forest-500 hover:bg-forest-400 text-white px-4 py-2.5 rounded-xl text-xs font-body font-semibold transition-colors">
              <MessageSquare size={13} /> Open SMS to {MAS_SHORT_CODE}
            </a>
          </Card>

          <Card icon={Search} title="2 · Check the NAFDAC number">
            <p className="text-sm font-body text-clay/70 leading-relaxed">
              Every approved medicine has a NAFDAC registration number printed on the pack (for example <span className="font-mono">A4-1234</span>).
              Search the product name or number on the <ExtLink href={GREENBOOK_URL}>NAFDAC Greenbook</ExtLink>. If it isn&apos;t listed, don&apos;t take it.
            </p>
          </Card>

          <Card icon={AlertTriangle} title="3 · Red-flag checklist">
            <p className="text-xs font-body text-clay/40 mb-3">Tick anything that applies to your medicine. Nothing here is saved.</p>
            <div className="space-y-2">
              {RED_FLAGS.map(flag => (
                <label key={flag.id} className="flex items-start gap-3 text-sm font-body text-clay/70 cursor-pointer">
                  <input type="checkbox" checked={checked.includes(flag.id)} onChange={() => toggle(flag.id)}
                    className="mt-1 accent-forest-500 flex-shrink-0" />
                  {flag.label}
                </label>
              ))}
            </div>

            {verdict === "do-not-use" ? (
              <div className="mt-4 flex gap-3 rounded-xl bg-red-500/10 border border-red-500/30 p-4">
                <AlertTriangle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-body text-red-400 leading-relaxed">
                  Don&apos;t take this medicine. Show it to a licensed pharmacist and report it to NAFDAC.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex gap-3 rounded-xl bg-forest-500/10 border border-forest-500/20 p-4">
                <CheckCircle size={16} className="text-forest-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-body text-clay/60 leading-relaxed">
                  No red flags ticked. Still do the scratch-code check if the pack has one, and buy from licensed pharmacies.
                </p>
              </div>
            )}
          </Card>

          <Card icon={Flag} title="4 · Report a suspected fake">
            <p className="text-sm font-body text-clay/70 leading-relaxed">
              Keep the pack and receipt, and report it through the official channels on the <ExtLink href={NAFDAC_URL}>NAFDAC website</ExtLink>.
              Reporting protects others from the same batch.
            </p>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
