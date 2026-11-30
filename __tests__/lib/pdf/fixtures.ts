import type { TriageResponse, UserProfile } from "@/types";

export const baseProfile: UserProfile = {
  uid: "u1",
  fullName: "Ada Obi",
  email: "ada@example.ng",
  conditions: [],
  allergies: ["Penicillin"],
  medications: ["Metformin"],
  pastSurgeries: [],
  tipsRead: [],
};

export const fullProfile: UserProfile = {
  ...baseProfile,
  phone: "08031234567",
  dateOfBirth: "1997-11-30",
  gender: "female",
  bloodGroup: "O+",
  genotype: "AS",
  state: "Lagos",
  geopoliticalZone: "South West",
  heightCm: "165",
  weightKg: "62",
  isPregnant: true,
  pregnancyWeeks: "24",
  conditions: ["Diabetes"],
  pastSurgeries: ["Appendectomy"],
  familyHistory: ["Hypertension (father)"],
  smoking: "never",
  alcohol: "occasional",
  emergencyContact: { name: "Chidi Obi", relationship: "Brother", phone: "08097654321" },
  insuranceProvider: "NHIA",
  insuranceNumber: "NHIA-778812",
  preferredHospital: "LUTH",
};

export const clinicResponse: TriageResponse = {
  summary: "Fever and headache for two days, consistent with malaria.",
  possible_causes: ["Malaria", "Typhoid fever"],
  questions_to_ask: [],
  urgency_level: "CLINIC_VISIT",
  recommended_action: ["Get a malaria test today"],
  warnings: ["⚠️ Seek care if you develop a stiff neck"],
  disclaimer: "Not a diagnosis.",
};

export const emergencyResponse: TriageResponse = {
  ...clinicResponse,
  summary: "EMERGENCY: chest pain needs immediate attention.",
  urgency_level: "EMERGENCY",
};
