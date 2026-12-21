import type { Facility, FacilityKind, FacilityLevel, FacilityOwnership, NearbyFacility } from "./types";

export const NEARBY_RADIUS_KM = 50;

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function tileKey(lat: number, lng: number): string {
  return `${Math.floor(lat)}_${Math.floor(lng)}`;
}

// A 3×3 block of 1° tiles always contains every point within ~110 km, which
// comfortably covers NEARBY_RADIUS_KM.
export function tilesAround(lat: number, lng: number): string[] {
  const keys: string[] = [];
  for (let dLat = -1; dLat <= 1; dLat++) {
    for (let dLng = -1; dLng <= 1; dLng++) {
      keys.push(tileKey(lat + dLat, lng + dLng));
    }
  }
  return keys;
}

export interface RankOptions {
  count: number;
  maxKm: number;
  /** If fewer than this many are within maxKm, top up with the nearest beyond it. */
  minResults?: number;
  /** General, specialist and teaching hospitals only: where to send an emergency. */
  majorHospitalsOnly?: boolean;
}

const MAJOR_KINDS: ReadonlySet<FacilityKind | undefined> = new Set<FacilityKind | undefined>([
  "GENERAL_HOSPITAL", "SPECIALIST_HOSPITAL", "TEACHING_HOSPITAL",
]);

export function isMajorHospital(f: Facility): boolean {
  // The registry marks some small clinics "Tertiary"; their kind is more reliable.
  return f.kind ? MAJOR_KINDS.has(f.kind) : f.level === "TERTIARY";
}

export function rankByDistance(
  facilities: Facility[],
  lat: number,
  lng: number,
  { count, maxKm, minResults = 0, majorHospitalsOnly = false }: RankOptions,
): NearbyFacility[] {
  const sorted = facilities
    .filter(f => !majorHospitalsOnly || isMajorHospital(f))
    .map(f => ({ ...f, distanceKm: haversineKm(lat, lng, f.lat, f.lng) }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const within = sorted.filter(f => f.distanceKm <= maxKm);
  const chosen = within.length >= minResults ? within : sorted.slice(0, minResults);
  return chosen.slice(0, count);
}

export type LocationQuality = "precise" | "approximate" | "rough";

/** Browsers without GPS (most laptops) guess from the network, often tens of km off. */
export function locationQuality(accuracyMetres: number): LocationQuality {
  if (accuracyMetres <= 1000) return "precise";
  if (accuracyMetres <= 10_000) return "approximate";
  return "rough";
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

// Tile rows are stored as tuples to keep the files small (see scripts/build-facilities.py):
// [id, name, level, kind, ownership, state, lga, lat, lng]
type KindCode = "H" | "L" | "C" | "G" | "S" | "T" | "";
type TileRow = [string, string, "P" | "S" | "T", KindCode, "G" | "X" | "U", string, string, number, number];

const LEVELS: Record<TileRow[2], FacilityLevel> = { P: "PRIMARY", S: "SECONDARY", T: "TERTIARY" };
const OWNERS: Record<TileRow[4], FacilityOwnership> = { G: "PUBLIC", X: "PRIVATE", U: "UNKNOWN" };
const KINDS: Record<Exclude<KindCode, "">, FacilityKind> = {
  H: "HEALTH_POST",
  L: "PRIMARY_CLINIC",
  C: "PRIMARY_HEALTH_CENTRE",
  G: "GENERAL_HOSPITAL",
  S: "SPECIALIST_HOSPITAL",
  T: "TEACHING_HOSPITAL",
};

export function fromRow([id, name, level, kind, owner, state, lga, lat, lng]: TileRow): Facility {
  return {
    id, name, level: LEVELS[level], kind: kind ? KINDS[kind] : undefined,
    ownership: OWNERS[owner], state, lga, lat, lng,
  };
}

const tileCache = new Map<string, Promise<Facility[]>>();

function loadTile(key: string): Promise<Facility[]> {
  let p = tileCache.get(key);
  if (!p) {
    p = fetch(`/facilities/${key}.json`)
      .then(res => (res.ok ? (res.json() as Promise<TileRow[]>) : []))
      .then(rows => rows.map(fromRow))
      .catch(() => {
        tileCache.delete(key);
        return [];
      });
    tileCache.set(key, p);
  }
  return p;
}

export async function loadFacilitiesNear(lat: number, lng: number): Promise<Facility[]> {
  const tiles = await Promise.all(tilesAround(lat, lng).map(loadTile));
  return tiles.flat();
}

export interface StateCentre {
  state: string;
  city: string;
  lat: number;
  lng: number;
}

// State capitals, used as the reference point when the user picks their state by hand.
export const STATE_CAPITALS: Readonly<Record<string, StateCentre>> = {
  Abia:          { state: "Abia",        city: "Umuahia",       lat: 5.5249,  lng: 7.4942 },
  Adamawa:       { state: "Adamawa",     city: "Yola",          lat: 9.2035,  lng: 12.4954 },
  "Akwa Ibom":   { state: "Akwa Ibom",   city: "Uyo",           lat: 5.0377,  lng: 7.9128 },
  Anambra:       { state: "Anambra",     city: "Awka",          lat: 6.2104,  lng: 7.0741 },
  Bauchi:        { state: "Bauchi",      city: "Bauchi",        lat: 10.3158, lng: 9.8442 },
  Bayelsa:       { state: "Bayelsa",     city: "Yenagoa",       lat: 4.9267,  lng: 6.2676 },
  Benue:         { state: "Benue",       city: "Makurdi",       lat: 7.7322,  lng: 8.5391 },
  Borno:         { state: "Borno",       city: "Maiduguri",     lat: 11.8333, lng: 13.1500 },
  "Cross River": { state: "Cross River", city: "Calabar",       lat: 4.9757,  lng: 8.3417 },
  Delta:         { state: "Delta",       city: "Asaba",         lat: 6.1985,  lng: 6.7319 },
  Ebonyi:        { state: "Ebonyi",      city: "Abakaliki",     lat: 6.3249,  lng: 8.1137 },
  Edo:           { state: "Edo",         city: "Benin City",    lat: 6.3350,  lng: 5.6037 },
  Ekiti:         { state: "Ekiti",       city: "Ado-Ekiti",     lat: 7.6211,  lng: 5.2214 },
  Enugu:         { state: "Enugu",       city: "Enugu",         lat: 6.4584,  lng: 7.5464 },
  FCT:           { state: "FCT",         city: "Abuja",         lat: 9.0765,  lng: 7.3986 },
  Gombe:         { state: "Gombe",       city: "Gombe",         lat: 10.2897, lng: 11.1673 },
  Imo:           { state: "Imo",         city: "Owerri",        lat: 5.4836,  lng: 7.0333 },
  Jigawa:        { state: "Jigawa",      city: "Dutse",         lat: 11.7562, lng: 9.3388 },
  Kaduna:        { state: "Kaduna",      city: "Kaduna",        lat: 10.5105, lng: 7.4165 },
  Kano:          { state: "Kano",        city: "Kano",          lat: 12.0022, lng: 8.5920 },
  Katsina:       { state: "Katsina",     city: "Katsina",       lat: 12.9908, lng: 7.6018 },
  Kebbi:         { state: "Kebbi",       city: "Birnin Kebbi",  lat: 12.4539, lng: 4.1975 },
  Kogi:          { state: "Kogi",        city: "Lokoja",        lat: 7.8023,  lng: 6.7333 },
  Kwara:         { state: "Kwara",       city: "Ilorin",        lat: 8.4966,  lng: 4.5421 },
  Lagos:         { state: "Lagos",       city: "Ikeja",         lat: 6.6018,  lng: 3.3515 },
  Nasarawa:      { state: "Nasarawa",    city: "Lafia",         lat: 8.4939,  lng: 8.5153 },
  Niger:         { state: "Niger",       city: "Minna",         lat: 9.6139,  lng: 6.5569 },
  Ogun:          { state: "Ogun",        city: "Abeokuta",      lat: 7.1557,  lng: 3.3451 },
  Ondo:          { state: "Ondo",        city: "Akure",         lat: 7.2571,  lng: 5.2058 },
  Osun:          { state: "Osun",        city: "Osogbo",        lat: 7.7827,  lng: 4.5418 },
  Oyo:           { state: "Oyo",         city: "Ibadan",        lat: 7.3775,  lng: 3.9470 },
  Plateau:       { state: "Plateau",     city: "Jos",           lat: 9.8965,  lng: 8.8583 },
  Rivers:        { state: "Rivers",      city: "Port Harcourt", lat: 4.8156,  lng: 7.0498 },
  Sokoto:        { state: "Sokoto",      city: "Sokoto",        lat: 13.0059, lng: 5.2476 },
  Taraba:        { state: "Taraba",      city: "Jalingo",       lat: 8.8937,  lng: 11.3596 },
  Yobe:          { state: "Yobe",        city: "Damaturu",      lat: 11.7470, lng: 11.9608 },
  Zamfara:       { state: "Zamfara",     city: "Gusau",         lat: 12.1704, lng: 6.6641 },
};
