"""Create all tables in the local SQLite database.

Idempotent: re-running this script does not destroy existing data.
"""

from __future__ import annotations

import sys
from pathlib import Path

# Allow `uv run python scripts/init_db.py` from the backend folder.
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from app import models as _models  # noqa: E402, F401
from app.database import DATABASE_URL, init_db  # noqa: E402


def main() -> int:
    print(f"Initializing Astr-OS database at {DATABASE_URL} ...")
    init_db()
    print("Tables created (or already present).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
