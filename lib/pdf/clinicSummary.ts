import type { jsPDF } from "jspdf";
import type { ClinicSummaryInput, UrgencyLevel } from "@/types";
import { createPdfWriter, pdfFileDate, type PdfOptions, type BannerTone } from "./document";
import { buildSummaryQrText } from "./qrText";
import { urgencyLabel } from "./text";
import { writePatientSection, writeMedicalSection, writeContactSection } from "./sections";

const TONE: Record<UrgencyLevel, BannerTone> = {
  EMERGENCY: "emergency",
  CLINIC_VISIT: "clinic",
  SELF_CARE: "self",
};

export async function buildClinicSummaryPdf(input: ClinicSummaryInput, options?: PdfOptions): Promise<jsPDF> {
  const { profile, response, symptoms, generatedAt } = input;
  const w = await createPdfWriter("Patient Triage Summary", generatedAt, buildSummaryQrText(input), options);

  w.banner(`URGENCY: ${urgencyLabel(response.urgency_level)}`, TONE[response.urgency_level]);

  if (profile) {
    writePatientSection(w, profile, generatedAt, false);
    writeMedicalSection(w, profile);
  } else {
    w.heading("Patient");
    w.paragraph("No health profile on file.");
  }

  w.heading("Symptoms reported (patient's own words)");
  w.list(symptoms);

  w.heading("Care4Me assessment");
  w.paragraph(response.summary);
  if (response.possible_causes.length) {
    w.row("Possible causes", response.possible_causes);
  }
  if (response.warnings.length) {
    w.row("Warnings", response.warnings);
  }
  w.row("Advised", response.recommended_action.join("; "));

  if (profile) writeContactSection(w, profile);

  return w.finish();
}

export async function downloadClinicSummary(input: ClinicSummaryInput): Promise<void> {
  const doc = await buildClinicSummaryPdf(input);
  doc.save(`Care4Me-Clinic-Summary-${pdfFileDate(input.generatedAt)}.pdf`);
}
