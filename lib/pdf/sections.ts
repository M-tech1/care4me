import type { UserProfile } from "@/types";
import { displayAge } from "@/lib/profile";
import type { PdfWriter } from "./document";

export function writePatientSection(w: PdfWriter, p: UserProfile, now: Date, includePhone: boolean): void {
  w.heading("Patient");
  w.row("Name", p.fullName);
  w.row("Age", displayAge(p, now));
  w.row("Date of birth", p.dateOfBirth);
  w.row("Sex", p.gender);
  if (includePhone) w.row("Phone", p.phone);
  w.row("Blood group", p.bloodGroup);
  w.row("Genotype", p.genotype);
  w.row("Height", p.heightCm && `${p.heightCm} cm`);
  w.row("Weight", p.weightKg && `${p.weightKg} kg`);
  w.row("State", [p.state, p.geopoliticalZone].filter(Boolean).join(", "));
  if (p.isPregnant) w.row("Pregnant", p.pregnancyWeeks ? `Yes, ${p.pregnancyWeeks} weeks` : "Yes");
}

export function writeMedicalSection(w: PdfWriter, p: UserProfile): void {
  w.heading("Medical history");
  w.row("Allergies", p.allergies.length ? p.allergies : "None recorded");
  w.row("Medications", p.medications.length ? p.medications : "None recorded");
  w.row("Conditions", p.conditions.length ? p.conditions : "None recorded");
  w.row("Past surgeries", p.pastSurgeries);
  w.row("Family history", p.familyHistory);
  w.row("Smoking", p.smoking);
  w.row("Alcohol", p.alcohol);
}

export function writeContactSection(w: PdfWriter, p: UserProfile): void {
  const ec = p.emergencyContact;
  const hasContact = !!(ec?.name || ec?.phone);
  const hasCare = !!(p.insuranceProvider || p.insuranceNumber || p.preferredHospital);
  if (!hasContact && !hasCare) return;
  w.heading("Emergency contact & insurance");
  if (hasContact && ec) {
    w.row("Emergency contact", [ec.name, ec.relationship && `(${ec.relationship})`].filter(Boolean).join(" "));
    w.row("Contact phone", ec.phone);
  }
  w.row("Insurance", p.insuranceProvider);
  w.row("Member number", p.insuranceNumber);
  w.row("Preferred hospital", p.preferredHospital);
}
