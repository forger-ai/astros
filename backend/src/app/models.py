from __future__ import annotations

from datetime import date, datetime, timezone
from uuid import uuid4

from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class BirthProfile(SQLModel, table=True):
    """Single-user birth profile. Astr-OS expects exactly one row per install."""

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    name: str
    birth_datetime_utc: datetime
    birth_date_local: date
    birth_time_local: str  # "HH:MM"
    birth_place_label: str
    birth_lat: float
    birth_lon: float
    birth_tz: str  # IANA timezone, e.g. "America/Santiago"
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class NatalChart(SQLModel, table=True):
    """Cached natal chart computed from a BirthProfile."""

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    profile_id: str = Field(index=True, foreign_key="birthprofile.id")
    planets_json: str
    houses_json: str
    aspects_json: str
    computed_at: datetime = Field(default_factory=utcnow)


class DailyReading(SQLModel, table=True):
    """Cached daily reading for one (profile, date) pair."""

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    profile_id: str = Field(index=True, foreign_key="birthprofile.id")
    date_str: str = Field(index=True)  # YYYY-MM-DD in user's local timezone
    transits_json: str
    sintonia: str = ""
    pregunta: str = ""
    cierre: str = ""
    source: str = "pending"  # "pending" | "codex" | "stub"
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class JournalEntry(SQLModel, table=True):
    """User's daily journal entry."""

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    profile_id: str = Field(index=True, foreign_key="birthprofile.id")
    date_str: str = Field(index=True)
    text: str
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class Reflection(SQLModel, table=True):
    """Espejo reflection generated for one JournalEntry."""

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    journal_entry_id: str = Field(index=True, foreign_key="journalentry.id")
    text: str
    source: str = "pending"  # "pending" | "codex" | "stub"
    created_at: datetime = Field(default_factory=utcnow)
