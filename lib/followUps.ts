import type { FollowUp, UrgencyLevel } from "@/types";

export const FOLLOW_UP_DELAY_MS = 86_400_000;

const DAY_MS = 86_400_000;
const SYMPTOM_PREVIEW = 50;

export function followUpActionFor(urgency: UrgencyLevel): "upsert" | "cancel" {
  return urgency === "EMERGENCY" ? "cancel" : "upsert";
}

export function pickFollowUpToShow(list: FollowUp[], now: Date): FollowUp | null {
  const due = list.filter(f => f.status === "pending" && f.dueAt.getTime() <= now.getTime());
  if (due.length === 0) return null;
  return due.reduce((newest, f) => (f.dueAt > newest.dueAt ? f : newest));
}

function whenAsked(createdAt: Date, now: Date): string {
  const days = Math.floor((now.getTime() - createdAt.getTime()) / DAY_MS);
  if (days <= 0) return "Earlier today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function preview(text: string): string {
  const t = text.trim();
  return t.length > SYMPTOM_PREVIEW ? `${t.slice(0, SYMPTOM_PREVIEW).trimEnd()}…` : t;
}

export function followUpPrompt(fu: FollowUp, now: Date): string {
  return `${whenAsked(fu.createdAt, now)} you asked about “${preview(fu.firstSymptom)}”. How are you feeling now?`;
}

export function buildFollowUpMessage(fu: FollowUp, answer: "same" | "worse"): string {
  const change = answer === "worse"
    ? "My symptoms have got worse since my last check."
    : "My symptoms have not improved since my last check; they are about the same.";
  return `Follow-up: ${change} I first described: "${fu.firstSymptom}". The earlier assessment was: ${fu.summary}`;
}
