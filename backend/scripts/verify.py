"""Lightweight sanity check for Astr-OS.

- Imports the FastAPI app to surface import-time errors.
- Initializes the database.
- Runs a Swiss Ephemeris sanity calc to confirm the Moshier model works.
"""

from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from app import models as _models  # noqa: E402, F401
from app.database import init_db  # noqa: E402
from app.ephemeris import compute_natal_chart  # noqa: E402
from app.main import app  # noqa: E402, F401


def main() -> int:
    init_db()

    # Pick a known datetime so the calc has a deterministic shape.
    dt = datetime(2000, 1, 1, 12, 0, tzinfo=timezone.utc)
    chart = compute_natal_chart(dt, lat=0.0, lon=0.0)
    planet_count = len(chart["planets"])
    aspect_count = len(chart["aspects"])
    sun_sign = chart["planets"]["sun"]["sign"]
    print(
        f"Astr-OS verify OK: {planet_count} planets, "
        f"{aspect_count} aspects, sun in {sun_sign}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
