import type { jsPDF } from "jspdf";
import type { UserProfile } from "@/types";
import { createPdfWriter, pdfFileDate, type PdfOptions } from "./document";
import { buildProfileQrText } from "./qrText";
import { writePatientSection, writeMedicalSection, writeContactSection } from "./sections";

export async function buildProfilePdf(profile: UserProfile, now: Date, options?: PdfOptions): Promise<jsPDF> {
  const w = await createPdfWriter("Patient Health Profile", now, buildProfileQrText(profile, now), options);
  writePatientSection(w, profile, now, true);
  writeMedicalSection(w, profile);
  writeContactSection(w, profile);
  return w.finish();
}

export async function downloadProfilePdf(profile: UserProfile): Promise<void> {
  const now = new Date();
  const doc = await buildProfilePdf(profile, now);
  doc.save(`Care4Me-Profile-${pdfFileDate(now)}.pdf`);
}
