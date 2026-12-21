"""Build public/facilities/*.json from the GRID3 NGA Health Facilities GeoPackage.

Source (CC BY 4.0, attribution required):
  CIESIN, GRID3 NGA - Health Facilities v2.0
  https://data.humdata.org/dataset/a3b971e7-2f6e-4d1c-b4b2-87698545e5ca

Usage:
  python -I scripts/build-facilities.py path/to/nga_health_facilities_v2_0.gpkg

Writes one file per 1-degree tile, named "{floor(lat)}_{floor(lng)}.json". Each file
is a list of rows: [id, name, level, kind, ownership, state, lga, lat, lng]
  level:     P (primary) / S (secondary) / T (tertiary)
  kind:      see KINDS below ("" if unknown)
  ownership: G (government) / X (private) / U (unknown)
Facilities whose level is "Unknown" are left out.
The app loads the 3x3 tiles around the user (lib/facilities/geo.ts).
"""
import json
import math
import os
import sqlite3
import sys
from collections import defaultdict

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "facilities")

# Nigeria's bounding box, to drop points with swapped or missing coordinates.
LAT_RANGE = (4.0, 14.0)
LNG_RANGE = (2.6, 14.7)

STATE_ALIASES = {
    "Fct": "FCT",
    "Federal Capital Territory": "FCT",
    "Abuja": "FCT",
    "Nassarawa": "Nasarawa",
    "Akwa-Ibom": "Akwa Ibom",
    "Cross-River": "Cross River",
}

LEVELS = {"Primary": "P", "Secondary": "S", "Tertiary": "T"}
OWNERS = {"Public": "G", "Private": "X"}
KINDS = {
    "Health Post": "H",
    "Primary Health Clinic": "L",
    "Primary Health Center": "C",
    "General Hospital": "G",
    "Specialized Hospital": "S",
    "Teaching/Tertiary Hospital": "T",
}


def clean(s: object) -> str:
    return " ".join(str(s or "").split())


def main(path: str) -> None:
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    q = """select OBJECTID, facility_name, facility_level, facility_level_option,
                  ownership, state, lga, latitude, longitude
           from NGA_health_facilities_v2_0"""

    tiles: dict[str, list[list[object]]] = defaultdict(list)
    skipped: dict[str, int] = defaultdict(int)
    for gid, name, level, option, owner, state, lga, lat, lng in con.execute(q):
        name = clean(name)
        lvl = LEVELS.get(clean(level))
        if not name or lat is None or lng is None:
            skipped["no name/coordinates"] += 1
            continue
        if lvl is None:
            skipped["unknown level"] += 1
            continue
        if not (LAT_RANGE[0] <= lat <= LAT_RANGE[1] and LNG_RANGE[0] <= lng <= LNG_RANGE[1]):
            skipped["outside Nigeria"] += 1
            continue
        state = clean(state)
        state = STATE_ALIASES.get(state, state)
        lat, lng = round(lat, 5), round(lng, 5)
        tiles[f"{math.floor(lat)}_{math.floor(lng)}"].append([
            str(gid), name, lvl, KINDS.get(clean(option), ""), OWNERS.get(clean(owner), "U"),
            state, clean(lga), lat, lng,
        ])

    # The registry lists some facilities twice with slightly different points.
    for key, rows in tiles.items():
        kept: list[list[object]] = []
        for r in rows:
            dup = any(
                k[1].lower() == r[1].lower() and k[6] == r[6]
                and abs(k[7] - r[7]) < 0.009 and abs(k[8] - r[8]) < 0.009
                for k in kept
            )
            if dup:
                skipped["duplicate"] += 1
            else:
                kept.append(r)
        tiles[key] = kept

    os.makedirs(OUT_DIR, exist_ok=True)
    for f in os.listdir(OUT_DIR):
        if f.endswith(".json"):
            os.remove(os.path.join(OUT_DIR, f))
    total = 0
    for key, rows in sorted(tiles.items()):
        rows.sort(key=lambda r: r[0])
        with open(os.path.join(OUT_DIR, f"{key}.json"), "w", encoding="utf-8") as fh:
            json.dump(rows, fh, ensure_ascii=False, separators=(",", ":"))
        total += len(rows)
    print(f"wrote {total} facilities in {len(tiles)} tiles; skipped {dict(skipped)}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
