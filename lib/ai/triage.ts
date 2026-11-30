import type { TriageResponse, UserProfile, ClinicalContext } from "@/types";
import { displayAge } from "@/lib/profile";

const DISCLAIMER = "Care4Me is not a doctor and cannot diagnose medical conditions. This is for educational guidance only. Always consult a qualified Nigerian healthcare professional.";

const EMERGENCY_KEYWORDS = [
  "chest pain", "chest tight", "can't breathe", "cannot breathe",
  "not breathing", "unconscious", "fainted", "fainting", "seizure",
  "stroke", "heart attack", "severe bleeding", "vomiting blood",
  "coughing blood", "overdose", "poisoning", "suicide",
];

export function checkEmergencyFlags(message: string): boolean {
  const lower = message.toLowerCase();
  return EMERGENCY_KEYWORDS.some(kw => lower.includes(kw));
}

const EMERGENCY_RESPONSE: TriageResponse = {
  summary: "EMERGENCY: Your symptoms require immediate medical attention. Do not wait.",
  possible_causes: ["Cardiac emergency", "Severe respiratory distress", "Other life-threatening condition"],
  questions_to_ask: [],
  urgency_level: "EMERGENCY",
  recommended_action: [
    "Go to the nearest hospital emergency room IMMEDIATELY",
    "Call emergency services: 112 (national) or 767 (Lagos)",
    "Do NOT drive yourself — get someone to take you or call an ambulance",
    "Sit upright and stay calm while waiting for help",
  ],
  warnings: [
    "⚠️ This is a medical emergency. Do not delay seeking care.",
    "Every minute matters — call 112 now.",
  ],
  disclaimer: "Care4Me has detected emergency symptoms. Seek immediate professional medical care. Emergency: 112",
};

const MOCK_RESPONSES: Record<string, TriageResponse> = {
  fever: {
    summary: "You present with fever symptoms — consistent with malaria or typhoid, both common in Nigeria especially during rainy season.",
    possible_causes: [
      "Malaria (high risk — check if it's rainy season)",
      "Typhoid fever",
      "Viral infection",
      "Dengue fever",
    ],
    questions_to_ask: [
      "Have you been outdoors near stagnant water recently?",
      "Do you have chills, sweating, or body aches?",
      "Have you taken any medication for the fever?",
    ],
    urgency_level: "CLINIC_VISIT",
    recommended_action: [
      "Visit your nearest clinic or PHC today for a malaria rapid test (RDT)",
      "Do not self-medicate with antimalarials without a confirmed test",
      "Keep hydrated — drink clean water or oral rehydration solution",
      "Use paracetamol to manage fever while waiting for medical care",
      "Sleep under an insecticide-treated net tonight",
    ],
    warnings: [
      "If fever exceeds 39°C or you develop confusion, go to a hospital immediately",
      "Untreated malaria can become life-threatening within 24–48 hours",
    ],
    disclaimer: DISCLAIMER,
  },
  stomach: {
    summary: "You have gastrointestinal symptoms that may indicate food poisoning, gastroenteritis, or a related condition.",
    possible_causes: [
      "Food poisoning",
      "Gastroenteritis (stomach bug)",
      "Typhoid fever",
      "Peptic ulcer",
    ],
    questions_to_ask: [
      "Did you eat anything unusual in the last 24 hours?",
      "Is anyone else in your household experiencing the same symptoms?",
      "Do you see blood in your stool or vomit?",
    ],
    urgency_level: "CLINIC_VISIT",
    recommended_action: [
      "Drink oral rehydration solution (ORS) or clean water frequently to avoid dehydration",
      "Avoid solid food until vomiting stops",
      "Visit a clinic if symptoms persist beyond 24 hours",
      "Seek emergency care immediately if you see blood",
    ],
    warnings: [
      "Dehydration from diarrhoea and vomiting can become serious quickly — keep drinking fluids",
    ],
    disclaimer: DISCLAIMER,
  },
  headache: {
    summary: "You are experiencing headache symptoms. Most headaches are tension-related, but a persistent or severe headache warrants medical evaluation.",
    possible_causes: [
      "Tension headache",
      "Dehydration",
      "Malaria (common in Nigeria)",
      "Hypertension",
      "Migraine",
    ],
    questions_to_ask: [
      "How long have you had the headache?",
      "Do you also have fever, stiff neck, or sensitivity to light?",
      "Have you been drinking enough water today?",
    ],
    urgency_level: "SELF_CARE",
    recommended_action: [
      "Drink at least 2 glasses of water and rest in a quiet, dark room",
      "Take paracetamol or ibuprofen as directed on the pack",
      "Visit a clinic if the headache persists more than 2 days or is very severe",
    ],
    warnings: [
      "A sudden, extremely severe headache ('worst of your life') or headache with stiff neck could be serious — seek emergency care",
    ],
    disclaimer: DISCLAIMER,
  },
  default: {
    summary: "You've described some symptoms. Without more detail I'll give you general guidance — please provide more specifics for a better assessment.",
    possible_causes: [
      "Viral infection",
      "Fatigue or stress",
      "Dehydration",
      "Nutritional deficiency",
    ],
    questions_to_ask: [
      "How long have you been feeling this way?",
      "Do you have a fever?",
      "Any recent travel or exposure to sick people?",
    ],
    urgency_level: "SELF_CARE",
    recommended_action: [
      "Rest and drink at least 2 litres of clean water daily",
      "Monitor your symptoms over the next 24–48 hours",
      "Visit your nearest pharmacy for OTC remedies if symptoms persist",
      "Visit your local Primary Health Care centre if symptoms worsen",
    ],
    warnings: [
      "Visit a clinic if you develop fever above 38.5°C or symptoms persist beyond 3 days",
    ],
    disclaimer: DISCLAIMER,
  },
};

function pickMockResponse(message: string): TriageResponse {
  const m = message.toLowerCase();
  if (m.includes("fever") || m.includes("malaria") || m.includes("hot") || m.includes("temperature") || m.includes("chills")) return MOCK_RESPONSES.fever;
  if (m.includes("stomach") || m.includes("diarrhoea") || m.includes("diarrhea") || m.includes("vomit") || m.includes("nausea") || m.includes("nauseous")) return MOCK_RESPONSES.stomach;
  if (m.includes("headache") || m.includes("head ache") || m.includes("migraine")) return MOCK_RESPONSES.headache;
  return MOCK_RESPONSES.default;
}

function toClinicalContext(profile?: UserProfile): ClinicalContext | undefined {
  if (!profile) return undefined;
  const {
    gender, bloodGroup, geopoliticalZone, isPregnant, pregnancyWeeks, conditions, allergies, medications,
    genotype, heightCm, weightKg, familyHistory, smoking, alcohol, state,
  } = profile;
  return {
    age: displayAge(profile), gender, bloodGroup, geopoliticalZone, isPregnant, pregnancyWeeks, conditions, allergies, medications,
    genotype, heightCm, weightKg, familyHistory, smoking, alcohol, state,
  };
}

export async function triageSymptoms(
  userMessage: string,
  conversationHistory: { role: "user" | "assistant"; content: string }[],
  userProfile?: UserProfile
): Promise<TriageResponse> {
  const res = await fetch("/api/triage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: userMessage, history: conversationHistory, userProfile: toClinicalContext(userProfile) }),
  });

  if (!res.ok) {
    console.error("[triageSymptoms] API error", res.status);
    return pickMockResponse(userMessage);
  }

  return res.json() as Promise<TriageResponse>;
}
