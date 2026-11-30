// VERIFY before launch: confirm the MAS short code, Greenbook URL and reporting channels with NAFDAC.
export const MAS_SHORT_CODE = "38353";
export const GREENBOOK_URL = "https://greenbook.nafdac.gov.ng";
export const NAFDAC_URL = "https://nafdac.gov.ng";

export const MAS_STEPS: string[] = [
  "Look for a scratch-off panel on the pack (common on antimalarials and antibiotics).",
  "Scratch it gently to reveal the PIN.",
  `Text the PIN to ${MAS_SHORT_CODE}, or to the number printed beside the panel. The SMS is free.`,
  "Read the reply: it tells you whether the product is genuine. If it says fake or unknown, don't take it.",
];

export interface RedFlag {
  id: string;
  label: string;
}

export const RED_FLAGS: RedFlag[] = [
  { id: "spelling", label: "Spelling mistakes or blurry printing on the pack or leaflet" },
  { id: "no-nafdac", label: "No NAFDAC registration number on the pack" },
  { id: "expiry", label: "Expiry date missing, changed or already passed" },
  { id: "seal", label: "Broken, loose or re-glued seal" },
  { id: "batch", label: "No batch or lot number" },
  { id: "price", label: "Price much lower than usual" },
  { id: "appearance", label: "Colour, shape, taste or smell different from your usual medicine" },
  { id: "seller", label: "Bought from a hawker, market stall or unlicensed seller" },
  { id: "mas-fail", label: "Scratch-code SMS said fake, used or not recognised" },
];

const RED_FLAG_IDS = new Set(RED_FLAGS.map(f => f.id));

export function medicineVerdict(checkedIds: string[]): "no-flags" | "do-not-use" {
  return checkedIds.some(id => RED_FLAG_IDS.has(id)) ? "do-not-use" : "no-flags";
}
