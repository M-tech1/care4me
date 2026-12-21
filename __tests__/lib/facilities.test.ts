import {
  tileKey,
  tilesAround,
  rankByDistance,
  locationQuality,
  formatDistance,
  STATE_CAPITALS,
  fromRow,
} from "@/lib/facilities/geo";
import { STATES } from "@/lib/nigeria";
import type { Facility } from "@/lib/facilities/types";

function fac(id: string, lat: number, lng: number, level: Facility["level"] = "PRIMARY", kind?: Facility["kind"]): Facility {
  return { id, name: id, level, kind, ownership: "PUBLIC", state: "Kano", lga: "Nassarawa", lat, lng };
}

describe("tileKey / tilesAround", () => {
  it("floors coordinates to a 1-degree cell", () => {
    expect(tileKey(12.0022, 8.592)).toBe("12_8");
    expect(tileKey(6.45, 3.39)).toBe("6_3");
  });

  it("returns the cell and its 8 neighbours", () => {
    const tiles = tilesAround(12.5, 8.5);
    expect(tiles).toHaveLength(9);
    expect(tiles).toEqual(expect.arrayContaining(["11_7", "12_8", "13_9"]));
  });
});

describe("rankByDistance", () => {
  const kano = { lat: 12.0022, lng: 8.592 };
  const near = fac("near", 12.01, 8.6);
  const mid = fac("mid", 12.2, 8.6, "SECONDARY", "GENERAL_HOSPITAL");
  const nursingHome = fac("nursing", 12.02, 8.6, "SECONDARY");
  const abuja = fac("abuja", 9.05, 7.49, "TERTIARY");

  it("sorts by distance and drops facilities beyond maxKm", () => {
    const r = rankByDistance([abuja, mid, near], kano.lat, kano.lng, { count: 10, maxKm: 50 });
    expect(r.map(f => f.id)).toEqual(["near", "mid"]);
  });

  it("falls back to the nearest few when nothing is within maxKm", () => {
    const r = rankByDistance([abuja], kano.lat, kano.lng, { count: 10, maxKm: 50, minResults: 3 });
    expect(r.map(f => f.id)).toEqual(["abuja"]);
  });

  it("keeps only general, specialist and teaching hospitals when majorHospitalsOnly is set", () => {
    const r = rankByDistance([near, nursingHome, mid], kano.lat, kano.lng, { count: 10, maxKm: 50, majorHospitalsOnly: true });
    expect(r.map(f => f.id)).toEqual(["mid"]);
  });

  it("limits to count", () => {
    const r = rankByDistance([near, mid], kano.lat, kano.lng, { count: 1, maxKm: 50 });
    expect(r).toHaveLength(1);
  });
});

describe("fromRow", () => {
  it("expands a compact tile row", () => {
    expect(fromRow(["7", "Sir Mohammed Sanusi General Hospital", "S", "G", "G", "Kano", "Kano Municipal", 12.0, 8.51])).toEqual({
      id: "7", name: "Sir Mohammed Sanusi General Hospital", level: "SECONDARY", kind: "GENERAL_HOSPITAL",
      ownership: "PUBLIC", state: "Kano", lga: "Kano Municipal", lat: 12.0, lng: 8.51,
    });
    expect(fromRow(["8", "X", "P", "", "U", "Kano", "Ungogo", 12.1, 8.5]).kind).toBeUndefined();
  });
});

describe("locationQuality", () => {
  it("classifies GPS accuracy in metres", () => {
    expect(locationQuality(30)).toBe("precise");
    expect(locationQuality(3000)).toBe("approximate");
    expect(locationQuality(40000)).toBe("rough");
  });
});

describe("formatDistance", () => {
  it("formats metres and kilometres", () => {
    expect(formatDistance(0.4)).toBe("400 m");
    expect(formatDistance(3.25)).toBe("3.3 km");
    expect(formatDistance(42.4)).toBe("42 km");
  });
});

describe("STATE_CAPITALS", () => {
  it("has a reference point for every state and the FCT", () => {
    expect(Object.keys(STATE_CAPITALS).sort()).toEqual(STATES);
  });
});
