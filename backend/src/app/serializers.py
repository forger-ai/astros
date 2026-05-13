"""Build text summaries that the frontend pastes into Codex prompt templates.

These are intentionally compact and in Spanish neutro, matching the
holistic-coach voice the Codex prompts expect.
"""

from __future__ import annotations

PLANET_LABELS_ES: dict[str, str] = {
    "sun": "Sol",
    "moon": "Luna",
    "mercury": "Mercurio",
    "venus": "Venus",
    "mars": "Marte",
    "jupiter": "Jupiter",
    "saturn": "Saturno",
    "uranus": "Urano",
    "neptune": "Neptuno",
    "pluto": "Pluton",
    "north_node": "Nodo Norte",
}

POINT_LABELS_ES: dict[str, str] = {
    **PLANET_LABELS_ES,
    "ascendente": "Ascendente",
    "medio_cielo": "Medio Cielo",
}


def natal_chart_summary(profile: dict, chart: dict) -> str:
    lines: list[str] = []
    if profile.get("name"):
        lines.append(f"Persona: {profile['name']}")
    if profile.get("birth_label"):
        lines.append(f"Nacimiento: {profile['birth_label']}")
    lines.append("")
    lines.append("Placements principales:")
    for name, planet in chart["planets"].items():
        label = PLANET_LABELS_ES.get(name, name)
        retro = " (R)" if planet.get("retrograde") else ""
        lines.append(
            f"- {label} en {planet['sign']}, casa {planet.get('house', '-')}{retro}"
        )
    asc_sign = chart["houses"]["ascendant"]["sign"]
    mc_sign = chart["houses"]["midheaven"]["sign"]
    lines.append(f"- Ascendente en {asc_sign}")
    lines.append(f"- Medio Cielo en {mc_sign}")
    lines.append("")
    aspects = chart.get("aspects") or []
    if aspects:
        lines.append("Aspectos relevantes:")
        for aspect in aspects[:12]:
            a = PLANET_LABELS_ES.get(aspect["a"], aspect["a"])
            b = PLANET_LABELS_ES.get(aspect["b"], aspect["b"])
            lines.append(
                f"- {a} {aspect['kind']} {b} (orbe {aspect['orb']:.2f})"
            )
    return "\n".join(lines)


def natal_context_for_reflection(chart: dict, max_aspects: int = 4) -> str:
    """Lighter summary used by the espejo prompt — Sun, Moon, Asc, top aspects."""
    planets = chart.get("planets", {})
    asc = chart["houses"]["ascendant"]["sign"]
    sun = planets.get("sun", {})
    moon = planets.get("moon", {})
    lines = [
        f"Sol en {sun.get('sign', '?')}, casa {sun.get('house', '-')}.",
        f"Luna en {moon.get('sign', '?')}, casa {moon.get('house', '-')}.",
        f"Ascendente en {asc}.",
    ]
    aspects = chart.get("aspects") or []
    if aspects:
        lines.append("")
        lines.append("Aspectos clave:")
        for aspect in aspects[:max_aspects]:
            a = PLANET_LABELS_ES.get(aspect["a"], aspect["a"])
            b = PLANET_LABELS_ES.get(aspect["b"], aspect["b"])
            lines.append(
                f"- {a} {aspect['kind']} {b} (orbe {aspect['orb']:.2f})"
            )
    return "\n".join(lines)


def transits_summary(transits: dict) -> str:
    lines: list[str] = []
    moon = transits.get("moon") or {}
    sun = transits.get("sun") or {}
    if moon.get("sign"):
        lines.append(f"Luna del dia en {moon['sign']}.")
    if sun.get("sign"):
        lines.append(f"Sol en {sun['sign']}.")
    lines.append("")
    lines.append("Transitos destacados (mas significativos arriba):")
    highlights = transits.get("highlights") or []
    if not highlights:
        lines.append("- Sin aspectos exactos relevantes hoy.")
    else:
        for h in highlights:
            t_label = PLANET_LABELS_ES.get(h["transit_planet"], h["transit_planet"])
            n_label = POINT_LABELS_ES.get(h["natal_point"], h["natal_point"])
            retro = " (R)" if h.get("transit_retrograde") else ""
            lines.append(
                f"- {t_label}{retro} en {h['transit_sign']}: "
                f"{h['kind']} con {n_label} natal (orbe {h['orb']:.2f})"
            )
    return "\n".join(lines)


def recent_themes_summary(entries: list[dict]) -> str:
    """Compact digest of the last ~10 journal entries for the daily reading prompt."""
    if not entries:
        return ""
    lines = ["Ultimas entradas del diario (mas reciente arriba):"]
    for entry in entries[:10]:
        text = (entry.get("text") or "").strip().replace("\n", " ")
        if len(text) > 220:
            text = text[:217] + "..."
        lines.append(f"- {entry.get('date', '?')}: {text}")
    return "\n".join(lines)


def recent_entries_for_reflection(entries: list[dict], max_entries: int = 6) -> str:
    """Slightly more verbose digest used inside the espejo prompt."""
    if not entries:
        return ""
    lines: list[str] = []
    for entry in entries[:max_entries]:
        text = (entry.get("text") or "").strip()
        if not text:
            continue
        if len(text) > 400:
            text = text[:397] + "..."
        lines.append(f"[{entry.get('date', '?')}] {text}")
    return "\n\n".join(lines)
