"""Today's transits compared with a stored natal chart.

This module never talks to an LLM. It only does astronomical comparison and
returns a structured list of the most relevant transit-natal aspects for the
day, which the frontend then feeds to the Codex prompt template.
"""

from __future__ import annotations

from datetime import datetime

from app.ephemeris import (
    angular_separation,
    compute_planet_positions,
    datetime_to_jd_ut,
)

# Transit orbs are tighter than natal orbs.
TRANSIT_ASPECT_TYPES: list[tuple[str, float, float]] = [
    ("conjuncion", 0.0, 4.0),
    ("oposicion", 180.0, 4.0),
    ("cuadratura", 90.0, 3.0),
    ("trigono", 120.0, 3.0),
    ("sextil", 60.0, 2.0),
]

# How much each transiting body weighs. Slower outer planets carry more weight
# because their aspects are rarer and last longer.
TRANSIT_PRIORITY: dict[str, int] = {
    "pluto": 6,
    "neptune": 5,
    "uranus": 5,
    "saturn": 5,
    "jupiter": 4,
    "north_node": 3,
    "mars": 3,
    "sun": 3,
    "mercury": 2,
    "venus": 2,
    "moon": 1,
}

HARD_KINDS = {"conjuncion", "oposicion", "cuadratura"}


def transits_for(natal_chart: dict, when_utc: datetime) -> dict:
    """Return a digest of relevant transits between `when_utc` and the natal chart."""
    jd_ut = datetime_to_jd_ut(when_utc)
    transiting = compute_planet_positions(jd_ut)

    natal_planets = natal_chart["planets"]
    natal_points: dict[str, float] = {
        name: planet["longitude"] for name, planet in natal_planets.items()
    }
    natal_points["ascendente"] = natal_chart["houses"]["ascendant"]["longitude"]
    natal_points["medio_cielo"] = natal_chart["houses"]["midheaven"]["longitude"]

    hits: list[dict] = []
    for t_name, t_data in transiting.items():
        for n_name, n_lon in natal_points.items():
            sep = angular_separation(t_data["longitude"], n_lon)
            for kind, angle, max_orb in TRANSIT_ASPECT_TYPES:
                orb = abs(sep - angle)
                if orb <= max_orb:
                    base = TRANSIT_PRIORITY.get(t_name, 1)
                    hardness_bonus = 1 if kind in HARD_KINDS else 0
                    tightness_bonus = 1 if orb <= max_orb / 2 else 0
                    hits.append(
                        {
                            "transit_planet": t_name,
                            "transit_sign": t_data["sign"],
                            "transit_retrograde": t_data["retrograde"],
                            "natal_point": n_name,
                            "kind": kind,
                            "angle": angle,
                            "orb": round(orb, 2),
                            "priority": base + hardness_bonus + tightness_bonus,
                        }
                    )
                    break

    hits.sort(key=lambda h: (-h["priority"], h["orb"]))
    top = hits[:5]

    moon = transiting["moon"]
    sun = transiting["sun"]

    return {
        "computed_at": when_utc.isoformat(),
        "moon": {
            "sign": moon["sign"],
            "longitude": moon["longitude"],
            "retrograde": moon["retrograde"],
        },
        "sun": {
            "sign": sun["sign"],
            "longitude": sun["longitude"],
        },
        "highlights": top,
        "all_count": len(hits),
    }
