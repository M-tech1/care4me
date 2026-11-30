import type { ClinicSummaryInput, UserProfile } from "@/types";
import { displayAge } from "@/lib/profile";
import { sanitizePdfText, formatPdfDate, formatPdfDateTime, urgencyLabel } from "./text";

export const QR_CHAR_BUDGET = 1000;

const FOOTER = "AI-generated. Not a diagnosis.";
const LINE_CAP = 200;

type Line = [label: string, value: string | string[] | undefined];

function renderLines(lines: Line[]): string {
  return lines
    .map(([label, value]) => {
      const v = Array.isArray(value) ? value.filter(Boolean).join(", ") : value?.trim();
      if (!v) return "";
      const line = `${label}: ${v}`;
      return line.length > LINE_CAP ? line.slice(0, LINE_CAP - 3).trimEnd() + "..." : line;
    })
    .filter(Boolean)
    .join("\n");
}

function identity(p: UserProfile): Line[] {
  return [
    ["Name", p.fullName],
    ["Age", displayAge(p)],
    ["Sex", p.gender],
    ["Blood group", p.bloodGroup],
    ["Genotype", p.genotype],
  ];
}

function pregnancy(p: UserProfile): Line[] {
  if (!p.isPregnant) return [];
  return [["Pregnant", p.pregnancyWeeks ? `Yes, ${p.pregnancyWeeks} weeks` : "Yes"]];
}

function background(p: UserProfile): Line[] {
  const ec = p.emergencyContact;
  return [
    ["Past surgeries", p.pastSurgeries],
    ["Family history", p.familyHistory],
    ["Height/weight", [p.heightCm && `${p.heightCm} cm`, p.weightKg && `${p.weightKg} kg`].filter(Boolean).join(", ")],
    ["Smoking", p.smoking],
    ["Alcohol", p.alcohol],
    ["Emergency contact", ec?.name ? [ec.name, ec.relationship && `(${ec.relationship})`, ec.phone].filter(Boolean).join(" ") : undefined],
    ["Insurance", [p.insuranceProvider, p.insuranceNumber].filter(Boolean).join(" ")],
    ["Preferred hospital", p.preferredHospital],
  ];
}

// Each line is capped so one long field can't starve the rest. Sections arrive highest priority first; whatever overflows the budget is trimmed, then everything after it dropped.
function assemble(header: string, sections: Line[][]): string {
  const head = sanitizePdfText(header);
  const foot = FOOTER;
  let remaining = QR_CHAR_BUDGET - head.length - foot.length - 2;
  const parts: string[] = [];

  for (const section of sections) {
    const text = sanitizePdfText(renderLines(section));
    if (!text) continue;
    const cost = text.length + 1;
    if (cost <= remaining) {
      parts.push(text);
      remaining -= cost;
      continue;
    }
    if (remaining > 24) parts.push(text.slice(0, remaining - 4).trimEnd() + "...");
    break;
  }

  return [head, ...parts, foot].join("\n");
}

export function buildProfileQrText(profile: UserProfile, now: Date): string {
  return assemble(`CARE4ME PATIENT PROFILE - ${formatPdfDate(now)}`, [
    identity(profile),
    [["Allergies", profile.allergies]],
    [["Medications", profile.medications]],
    [["Conditions", profile.conditions]],
    pregnancy(profile),
    background(profile),
  ]);
}

export function buildSummaryQrText({ profile, response, symptoms, generatedAt }: ClinicSummaryInput): string {
  const p = profile;
  return assemble(`CARE4ME TRIAGE SUMMARY - ${formatPdfDateTime(generatedAt)}`, [
    p ? identity(p) : [],
    p ? [["Allergies", p.allergies]] : [],
    p ? [["Medications", p.medications]] : [],
    p ? [["Conditions", p.conditions]] : [],
    p ? pregnancy(p) : [],
    [["Urgency", urgencyLabel(response.urgency_level)]],
    [["Symptoms", symptoms.join(" | ")]],
    [["Assessment", response.summary]],
    [["Warnings", response.warnings], ["Possible causes", response.possible_causes]],
    p ? background(p) : [],
  ]);
}
