import type { Zone } from "@/types";
import { zoneForState } from "@/lib/nigeria";

export type RiskLevel = "elevated" | "high";

export interface SeasonalRisk {
  id: string;
  title: string;
  months: number[];
  zones: Zone[];
  hotspotStates?: string[];
  level: RiskLevel;
  message: string;
  actions: string[];
}

export interface ActiveRisk {
  risk: SeasonalRisk;
  level: RiskLevel;
}

export const NCDC_URL = "https://ncdc.gov.ng";

const ALL_ZONES: Zone[] = ["North Central", "North East", "North West", "South East", "South South", "South West"];
const NORTH: Zone[] = ["North Central", "North East", "North West"];

// Typical seasonal patterns, not live outbreak data. Review yearly against NCDC situation reports.
export const SEASONAL_RISKS: SeasonalRisk[] = [
  {
    id: "malaria",
    title: "Malaria",
    months: [4, 5, 6, 7, 8, 9, 10],
    zones: ALL_ZONES,
    level: "high",
    message: "Rainy season brings more mosquitoes, so malaria is a high seasonal risk right now.",
    actions: [
      "Sleep under an insecticide-treated net every night",
      "Clear stagnant water around your home",
      "Get tested at a clinic if you have fever, chills or headache",
    ],
  },
  {
    id: "lassa",
    title: "Lassa fever",
    months: [12, 1, 2, 3, 4],
    zones: ALL_ZONES,
    hotspotStates: ["Edo", "Ondo", "Bauchi", "Taraba", "Ebonyi", "Plateau"],
    level: "elevated",
    message: "The dry season is Lassa fever season. It spreads through food or surfaces contaminated by rats.",
    actions: [
      "Store food and grains in rodent-proof containers",
      "Don't dry food in the open where rats can reach it",
      "See a doctor quickly for fever that doesn't respond to malaria treatment",
    ],
  },
  {
    id: "meningitis",
    title: "Meningitis",
    months: [12, 1, 2, 3, 4, 5, 6],
    zones: NORTH,
    level: "high",
    message: "Northern Nigeria is in the meningitis belt, and the dry season is the peak seasonal risk period.",
    actions: [
      "Ask a health centre about meningitis vaccination",
      "Avoid crowded, poorly ventilated rooms where possible",
      "Go to hospital immediately for fever with a stiff neck or a rash",
    ],
  },
  {
    id: "cholera",
    title: "Cholera",
    months: [6, 7, 8, 9, 10],
    zones: ALL_ZONES,
    level: "elevated",
    message: "Flooding in the rainy season can contaminate water supplies, raising the seasonal risk of cholera.",
    actions: [
      "Drink only boiled, treated or sealed water",
      "Wash hands with soap before eating and after the toilet",
      "Start ORS and go to a clinic for watery diarrhoea",
    ],
  },
  {
    id: "heat",
    title: "Heat & dehydration",
    months: [2, 3, 4, 5],
    zones: NORTH,
    level: "elevated",
    message: "The hot season brings a seasonal risk of heat exhaustion and dehydration.",
    actions: [
      "Drink water regularly, even before you feel thirsty",
      "Stay in the shade during the hottest hours",
      "Check on children and older relatives",
    ],
  },
  {
    id: "harmattan",
    title: "Harmattan",
    months: [11, 12, 1, 2],
    zones: ALL_ZONES,
    level: "elevated",
    message: "Dry, dusty Harmattan air can trigger asthma, coughs, nosebleeds and dry skin.",
    actions: [
      "Keep asthma inhalers with you",
      "Moisturise skin and drink plenty of water",
      "Cover your nose and mouth on very dusty days",
    ],
  },
];

export function getSeasonalRisks(date: Date, state?: string): ActiveRisk[] {
  const month = date.getMonth() + 1;
  const zone = zoneForState(state);

  return SEASONAL_RISKS
    .filter(r => r.months.includes(month))
    .filter(r => (zone ? r.zones.includes(zone) : r.zones.length === ALL_ZONES.length))
    .map(risk => ({
      risk,
      level: (state && risk.hotspotStates?.includes(state) ? "high" : risk.level) as RiskLevel,
    }))
    .sort((a, b) => (a.level === b.level ? a.risk.title.localeCompare(b.risk.title) : a.level === "high" ? -1 : 1));
}
