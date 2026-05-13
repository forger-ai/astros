"""Local natal-chart computation using Swiss Ephemeris in Moshier mode.

Moshier mode is a semi-analytic approximation that ships inside pyswisseph
itself, so no external ephemeris data files are needed at runtime. Accuracy
is sub-arcminute for the bodies used here, which is more than enough for
astrological work.
"""

from __future__ import annotations

import os
from datetime import datetime, timezone

import swisseph as swe

# ── Planet table ──────────────────────────────────────────────────────────────

PLANETS: dict[str, int] = {
    "sun": swe.SUN,
    "moon": swe.MOON,
    "mercury": swe.MERCURY,
    "venus": swe.VENUS,
    "mars": swe.MARS,
    "jupiter": swe.JUPITER,
    "saturn": swe.SATURN,
    "uranus": swe.URANUS,
    "neptune": swe.NEPTUNE,
    "pluto": swe.PLUTO,
    "north_node": swe.MEAN_NODE,
}

SIGNS: list[str] = [
    "aries",
    "tauro",
    "geminis",
    "cancer",
    "leo",
    "virgo",
    "libra",
    "escorpio",
    "sagitario",
    "capricornio",
    "acuario",
    "piscis",
]

# (kind, ideal_angle, max_orb_degrees)
ASPECT_TYPES: list[tuple[str, float, float]] = [
    ("conjuncion", 0.0, 8.0),
    ("oposicion", 180.0, 8.0),
    ("cuadratura", 90.0, 7.0),
    ("trigono", 120.0, 7.0),
    ("sextil", 60.0, 5.0),
]


def _calc_flags() -> int:
    mode = os.getenv("EPHEMERIS_MODE", "moshier").lower()
    if mode == "swiss":
        return swe.FLG_SWIEPH | swe.FLG_SPEED
    return swe.FLG_MOSEPH | swe.FLG_SPEED


def datetime_to_jd_ut(dt_utc: datetime) -> float:
    """Convert a UTC datetime to Julian Day (UT)."""
    if dt_utc.tzinfo is None:
        dt_utc = dt_utc.replace(tzinfo=timezone.utc)
    dt_utc = dt_utc.astimezone(timezone.utc)
    hour_decimal = (
        dt_utc.hour
        + dt_utc.minute / 60.0
        + dt_utc.second / 3600.0
        + dt_utc.microsecond / 3_600_000_000.0
    )
    return swe.julday(dt_utc.year, dt_utc.month, dt_utc.day, hour_decimal)


def sign_for_longitude(lon: float) -> tuple[str, float]:
    """Return (sign_name, position_within_sign_degrees) for an ecliptic longitude."""
    norm = lon % 360.0
    idx = int(norm // 30)
    return SIGNS[idx], norm - idx * 30.0


def house_for_longitude(lon: float, cusps: list[float]) -> int:
    """Determine which house (1..12) a longitude falls into, given house cusps."""
    norm = lon % 360.0
    for i in range(12):
        start = cusps[i] % 360.0
        end = cusps[(i + 1) % 12] % 360.0
        if start < end:
            if start <= norm < end:
                return i + 1
        else:
            # wraps past 0/360
            if norm >= start or norm < end:
                return i + 1
    return 12


def angular_separation(a: float, b: float) -> float:
    """Smallest angle between two ecliptic longitudes, in degrees."""
    d = abs(a - b) % 360.0
    return min(d, 360.0 - d)


def compute_planet_positions(jd_ut: float) -> dict[str, dict]:
    flags = _calc_flags()
    positions: dict[str, dict] = {}
    for name, code in PLANETS.items():
        values, _ = swe.calc_ut(jd_ut, code, flags)
        lon = values[0]
        speed_lon = values[3]
        sign, sign_lon = sign_for_longitude(lon)
        positions[name] = {
            "longitude": lon,
            "sign": sign,
            "sign_longitude": round(sign_lon, 4),
            "speed_longitude": speed_lon,
            "retrograde": speed_lon < 0,
        }
    return positions


def compute_aspects(positions: dict[str, dict]) -> list[dict]:
    names = list(positions.keys())
    aspects: list[dict] = []
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a, b = names[i], names[j]
            sep = angular_separation(
                positions[a]["longitude"], positions[b]["longitude"]
            )
            for kind, angle, max_orb in ASPECT_TYPES:
                orb = abs(sep - angle)
                if orb <= max_orb:
                    aspects.append(
                        {
                            "a": a,
                            "b": b,
                            "kind": kind,
                            "angle": angle,
                            "orb": round(orb, 2),
                        }
                    )
                    break
    aspects.sort(key=lambda x: x["orb"])
    return aspects


def compute_natal_chart(
    dt_utc: datetime,
    lat: float,
    lon: float,
    hsys: bytes = b"P",
) -> dict:
    """Compute a full natal chart.

    Returns a dict with keys: planets, houses, aspects.
    `hsys`: house system, bytes of length 1. Default Placidus.
    """
    jd_ut = datetime_to_jd_ut(dt_utc)
    positions = compute_planet_positions(jd_ut)
    cusps_tuple, ascmc = swe.houses(jd_ut, lat, lon, hsys)
    cusps = [float(c) for c in cusps_tuple]
    asc = float(ascmc[0])
    mc = float(ascmc[1])

    for name, p in positions.items():
        p["house"] = house_for_longitude(p["longitude"], cusps)

    aspects = compute_aspects(positions)

    asc_sign, _ = sign_for_longitude(asc)
    mc_sign, _ = sign_for_longitude(mc)

    return {
        "planets": positions,
        "houses": {
            "cusps": cusps,
            "ascendant": {"longitude": asc, "sign": asc_sign},
            "midheaven": {"longitude": mc, "sign": mc_sign},
            "system": "placidus" if hsys == b"P" else "whole_sign",
        },
        "aspects": aspects,
    }
