"""Recompute the cached natal chart from the stored birth profile.

Useful after edits to the ephemeris module, the house system default,
or when the cache was invalidated for any reason.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from sqlmodel import Session, select  # noqa: E402

from app.database import engine, init_db  # noqa: E402
from app.ephemeris import compute_natal_chart  # noqa: E402
from app.models import BirthProfile, NatalChart  # noqa: E402, F401


def main() -> int:
    init_db()
    with Session(engine) as session:
        profile = session.exec(select(BirthProfile).limit(1)).first()
        if not profile:
            print("No birth profile yet. Nothing to recompute.")
            return 0
        chart = compute_natal_chart(
            profile.birth_datetime_utc,
            profile.birth_lat,
            profile.birth_lon,
        )
        existing = session.exec(
            select(NatalChart).where(NatalChart.profile_id == profile.id)
        ).first()
        if existing:
            session.delete(existing)
            session.commit()
        natal = NatalChart(
            profile_id=profile.id,
            planets_json=json.dumps(chart["planets"]),
            houses_json=json.dumps(chart["houses"]),
            aspects_json=json.dumps(chart["aspects"]),
        )
        session.add(natal)
        session.commit()
    print(
        f"Recomputed natal chart for {profile.name}: "
        f"sun {chart['planets']['sun']['sign']}, "
        f"asc {chart['houses']['ascendant']['sign']}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
