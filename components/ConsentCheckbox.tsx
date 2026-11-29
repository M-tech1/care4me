"use client";
import Link from "next/link";

export default function ConsentCheckbox({ checked, onChange }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="bg-forest-950/50 border border-forest-700/20 rounded-2xl p-4">
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-forest-500 flex-shrink-0 cursor-pointer" />
        <span className="text-xs font-body text-clay/55 leading-relaxed">
          I am 18 or older and agree to the{" "}
          <Link href="/terms" target="_blank" className="text-forest-400 underline">Terms of Use</Link> and{" "}
          <Link href="/privacy" target="_blank" className="text-forest-400 underline">Privacy Policy</Link>.
          I give my explicit consent, under the Nigeria Data Protection Act 2023, for Care4Me to store my health
          information and to send my symptom descriptions and medical profile (never my name, email or phone)
          to its AI providers, which may process them outside Nigeria.
        </span>
      </label>
    </div>
  );
}
