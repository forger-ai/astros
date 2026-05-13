"""Birth-place geocoding via OpenStreetMap Nominatim + offline timezone resolution.

Geocoding only happens during birth-profile setup. After that the resolved
lat/lon/timezone are stored in the local database and never re-fetched.
"""

from __future__ import annotations

import os

import httpx
from timezonefinder import TimezoneFinder

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"

_tf: TimezoneFinder | None = None


def _tz_finder() -> TimezoneFinder:
    global _tf
    if _tf is None:
        _tf = TimezoneFinder(in_memory=True)
    return _tf


class GeocodeError(Exception):
    pass


def resolve_timezone(lat: float, lon: float) -> str:
    name = _tz_finder().timezone_at(lat=lat, lng=lon)
    if not name:
        raise GeocodeError("Could not resolve timezone from coordinates")
    return name


def geocode_place(query: str) -> dict:
    """Return {label, latitude, longitude, timezone} for a free-text place query."""
    cleaned = (query or "").strip()
    if not cleaned:
        raise GeocodeError("Empty place query")

    user_agent = os.getenv(
        "NOMINATIM_USER_AGENT", "astros-app/0.1 (forger.ai)"
    )

    try:
        resp = httpx.get(
            NOMINATIM_URL,
            params={
                "q": cleaned,
                "format": "json",
                "limit": 1,
                "addressdetails": 1,
            },
            headers={
                "User-Agent": user_agent,
                "Accept-Language": "es",
            },
            timeout=10.0,
        )
        resp.raise_for_status()
    except httpx.HTTPError as exc:
        raise GeocodeError(f"Nominatim request failed: {exc}") from exc

    items = resp.json()
    if not items:
        raise GeocodeError("No matches for that place")

    hit = items[0]
    try:
        lat = float(hit["lat"])
        lon = float(hit["lon"])
    except (KeyError, TypeError, ValueError) as exc:
        raise GeocodeError(f"Malformed geocoding response: {exc}") from exc

    label = hit.get("display_name") or cleaned
    tz_name = resolve_timezone(lat, lon)

    return {
        "label": label,
        "latitude": lat,
        "longitude": lon,
        "timezone": tz_name,
    }
