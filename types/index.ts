export type UrgencyLevel = "SELF_CARE" | "CLINIC_VISIT" | "EMERGENCY";

export type Zone = "North Central" | "North East" | "North West" | "South East" | "South South" | "South West";
export type Genotype = "AA" | "AS" | "AC" | "SS" | "SC";
export type SmokingStatus = "never" | "former" | "current";
export type AlcoholUse = "none" | "occasional" | "regular";

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface TriageResponse {
  summary: string;
  possible_causes: string[];
  questions_to_ask: string[];
  urgency_level: UrgencyLevel;
  recommended_action: string[];
  warnings: string[];
  disclaimer: string;
  _provider?: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: TriageResponse;
  isVoice?: boolean;
  ts: Date;
  agentsUsed?: string[];
}

export interface Conversation {
  id: string;
  uid: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  age?: string;
  gender?: string;
  bloodGroup?: string;
  geopoliticalZone?: string;
  isPregnant?: boolean;
  pregnancyWeeks?: string;
  conditions: string[];
  allergies: string[];
  medications: string[];
  pastSurgeries: string[];
  tipsRead: string[];
  consentVersion?: string;
  dateOfBirth?: string;
  state?: string;
  heightCm?: string;
  weightKg?: string;
  genotype?: Genotype;
  familyHistory?: string[];
  smoking?: SmokingStatus;
  alcohol?: AlcoholUse;
  emergencyContact?: EmergencyContact;
  insuranceProvider?: string;
  insuranceNumber?: string;
  preferredHospital?: string;
}

export type FollowUpStatus = "pending" | "better" | "same" | "worse" | "dismissed";

export interface FollowUp {
  id: string;
  conversationId: string;
  urgency: UrgencyLevel;
  summary: string;
  firstSymptom: string;
  createdAt: Date;
  dueAt: Date;
  status: FollowUpStatus;
  respondedAt?: Date;
}

export interface ClinicSummaryInput {
  profile: UserProfile | null;
  response: TriageResponse;
  symptoms: string[];
  generatedAt: Date;
}

// The only profile fields sent to third-party AI providers — no name, email, phone or account ID.
export type ClinicalContext = Partial<Pick<UserProfile,
  "age" | "gender" | "bloodGroup" | "geopoliticalZone" | "isPregnant" | "pregnancyWeeks" |
  "conditions" | "allergies" | "medications" |
  "genotype" | "heightCm" | "weightKg" | "familyHistory" | "smoking" | "alcohol" | "state"
>>;
