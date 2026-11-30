const REPLACEMENTS: [RegExp, string][] = [
  [/[‘’‚′]/g, "'"],
  [/[“”„″]/g, '"'],
  [/[–—−]/g, "-"],
  [/…/g, "..."],
  [/₦\s?/g, "NGN "],
  [/•/g, "-"],
  [/[   ]/g, " "],
];

// jsPDF's built-in fonts only cover WinAnsi; anything else renders as garbage, so reduce text to printable ASCII.
export function sanitizePdfText(s: string): string {
  let out = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
  return out
    .replace(/[^\x20-\x7E\n]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .split("\n").map(line => line.trim()).join("\n")
    .trim();
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatPdfDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatPdfDateTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatPdfDate(d)}, ${hh}:${mm}`;
}

export function urgencyLabel(level: string): string {
  return level.replace(/_/g, " ");
}
