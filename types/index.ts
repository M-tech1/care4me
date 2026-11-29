export type UrgencyLevel = "SELF_CARE" | "CLINIC_VISIT" | "EMERGENCY";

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
}

// The only profile fields sent to third-party AI providers — no name, email, phone or account ID.
export type ClinicalContext = Partial<Pick<UserProfile,
  "age" | "gender" | "bloodGroup" | "geopoliticalZone" | "isPregnant" | "pregnancyWeeks" |
  "conditions" | "allergies" | "medications"
>>;
