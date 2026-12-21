export type FacilityLevel = "PRIMARY" | "SECONDARY" | "TERTIARY";
export type FacilityOwnership = "PUBLIC" | "PRIVATE" | "UNKNOWN";
export type FacilityKind =
  | "HEALTH_POST"
  | "PRIMARY_CLINIC"
  | "PRIMARY_HEALTH_CENTRE"
  | "GENERAL_HOSPITAL"
  | "SPECIALIST_HOSPITAL"
  | "TEACHING_HOSPITAL";

export interface Facility {
  id: string;
  name: string;
  level: FacilityLevel;
  kind?: FacilityKind;
  ownership: FacilityOwnership;
  state: string;
  lga: string;
  lat: number;
  lng: number;
}

export interface NearbyFacility extends Facility {
  distanceKm: number;
}
