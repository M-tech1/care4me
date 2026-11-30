"use client";
import Link from "next/link";
import { Heart, ArrowLeft, Phone } from "lucide-react";
import { LEGAL_LAST_UPDATED } from "@/lib/legal";
import ThemeToggle from "@/components/ThemeToggle";

export interface LegalSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export default function LegalPage({ title, intro, sections }: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-screen bg-forest-950">
      <header className="sticky top-0 z-30 glass border-b border-veil/5">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-400 to-forest-700 flex items-center justify-center">
              <Heart size={15} className="text-white" />
            </div>
            <span className="font-display font-bold text-clay">Care4Me</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-1.5 text-xs font-body text-clay/50 hover:text-clay transition-colors">
              <ArrowLeft size={13} /> Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-10 lg:py-14 lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">
        <nav className="hidden lg:block">
          <div className="sticky top-24">
            <p className="text-xs font-mono text-clay/30 uppercase tracking-widest mb-3">Contents</p>
            <ol className="space-y-2">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-xs font-body text-clay/45 hover:text-forest-400 transition-colors leading-snug block">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <main className="min-w-0">
          <p className="text-xs font-mono text-forest-400 uppercase tracking-widest mb-3">Last updated {LEGAL_LAST_UPDATED}</p>
          <h1 className="font-display font-bold text-clay text-3xl lg:text-4xl tracking-tight mb-5">{title}</h1>
          <div className="text-base font-body text-clay/70 leading-relaxed mb-8">{intro}</div>

          <div className="flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 mb-10">
            <Phone size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-body text-clay/80 leading-relaxed">
              Care4Me is not an emergency service. If you or someone near you is in danger, call{" "}
              <a href="tel:112" className="font-semibold text-red-300 underline">112</a> (or 767 in Lagos) now.
            </p>
          </div>

          <div className="space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="font-display font-semibold text-clay text-xl mb-3">
                  <span className="text-forest-400 font-mono text-sm mr-2">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <div className="legal-prose">{s.content}</div>
              </section>
            ))}
          </div>

          <footer className="mt-16 pt-6 border-t border-veil/5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-body text-clay/40">
            <Link href="/privacy" className="hover:text-clay/70 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-clay/70 transition-colors">Terms of Use</Link>
            <a href="tel:112" className="hover:text-clay/70 transition-colors">Emergency: 112</a>
          </footer>
        </main>
      </div>
    </div>
  );
}
