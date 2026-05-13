"""Daily-loop endpoints.

The backend does NOT call Codex. It computes transits, returns a prompt
context the frontend can paste into the Codex prompt templates, and
accepts narrative results to cache by date.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Optional
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import BirthProfile, DailyReading, JournalEntry, NatalChart
from app.serializers import (
    natal_chart_summary,
    recent_themes_summary,
    transits_summary,
)
from app.transits import transits_for

router = APIRouter(prefix="/daily", tags=["daily"])


class PromptContext(BaseModel):
    natalSummary: str
    todayTransits: str
    recentThemes: str


class DailyReadingOut(BaseModel):
    date: str
    transits: dict
    sintonia: str
    pregunta: str
    cierre: str
    source: str
    has_journal: bool
    prompt_context: PromptContext


class DailyNarrativeInput(BaseModel):
    date: str
    sintonia: str
    pregunta: str
    cierre: str
    source: str = "codex"


def _build_prompt_context(
    profile: BirthProfile,
    chart: NatalChart,
    transits: dict,
    recent_entries: list[dict],
) -> PromptContext:
    profile_dict = {
        "name": profile.name,
        "birth_label": (
            f"{profile.birth_date_local.isoformat()} "
            f"{profile.birth_time_local} - {profile.birth_place_label}"
        ),
    }
    chart_dict = {
        "planets": json.loads(chart.planets_json),
        "houses": json.loads(chart.houses_json),
        "aspects": json.loads(chart.aspects_json),
    }
    return PromptContext(
        natalSummary=natal_chart_summary(profile_dict, chart_dict),
        todayTransits=transits_summary(transits),
        recentThemes=recent_themes_summary(recent_entries),
    )


def _today_str_for(profile: BirthProfile) -> str:
    user_tz = ZoneInfo(profile.birth_tz)
    return datetime.now(user_tz).date().isoformat()


@router.get("/today", response_model=DailyReadingOut)
def get_today(session: Session = Depends(get_session)) -> DailyReadingOut:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        raise HTTPException(status_code=404, detail="No birth profile set up")
    chart = session.exec(
        select(NatalChart).where(NatalChart.profile_id == profile.id).limit(1)
    ).first()
    if not chart:
        raise HTTPException(status_code=404, detail="No natal chart computed yet")

    today_str = _today_str_for(profile)
    now_utc = datetime.now(timezone.utc)

    chart_dict = {
        "planets": json.loads(chart.planets_json),
        "houses": json.loads(chart.houses_json),
        "aspects": json.loads(chart.aspects_json),
    }
    transits = transits_for(chart_dict, now_utc)

    reading = session.exec(
        select(DailyReading)
        .where(DailyReading.profile_id == profile.id)
        .where(DailyReading.date_str == today_str)
        .limit(1)
    ).first()

    if reading is None:
        reading = DailyReading(
            profile_id=profile.id,
            date_str=today_str,
            transits_json=json.dumps(transits),
        )
        session.add(reading)
        session.commit()
        session.refresh(reading)
    else:
        # Refresh transits but keep cached narrative if it was already generated.
        reading.transits_json = json.dumps(transits)
        reading.updated_at = datetime.utcnow()
        session.add(reading)
        session.commit()

    recent_rows = session.exec(
        select(JournalEntry)
        .where(JournalEntry.profile_id == profile.id)
        .where(JournalEntry.date_str != today_str)
        .order_by(JournalEntry.date_str.desc())
        .limit(10)
    ).all()
    recent_dicts = [{"date": e.date_str, "text": e.text} for e in recent_rows]

    has_journal = (
        session.exec(
            select(JournalEntry)
            .where(JournalEntry.profile_id == profile.id)
            .where(JournalEntry.date_str == today_str)
            .limit(1)
        ).first()
        is not None
    )

    return DailyReadingOut(
        date=today_str,
        transits=transits,
        sintonia=reading.sintonia,
        pregunta=reading.pregunta,
        cierre=reading.cierre,
        source=reading.source,
        has_journal=has_journal,
        prompt_context=_build_prompt_context(profile, chart, transits, recent_dicts),
    )


@router.post("/today", response_model=DailyReadingOut)
def save_today_narrative(
    body: DailyNarrativeInput,
    session: Session = Depends(get_session),
) -> DailyReadingOut:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        raise HTTPException(status_code=404, detail="No birth profile set up")
    reading = session.exec(
        select(DailyReading)
        .where(DailyReading.profile_id == profile.id)
        .where(DailyReading.date_str == body.date)
        .limit(1)
    ).first()
    if not reading:
        raise HTTPException(
            status_code=404,
            detail="No reading row for that date. GET /api/daily/today first.",
        )
    reading.sintonia = body.sintonia
    reading.pregunta = body.pregunta
    reading.cierre = body.cierre
    reading.source = body.source
    reading.updated_at = datetime.utcnow()
    session.add(reading)
    session.commit()
    return get_today(session)


class PastReadingOut(BaseModel):
    date: str
    sintonia: str
    pregunta: str
    cierre: str
    source: str
    journal_text: Optional[str] = None
    reflection_text: Optional[str] = None


@router.get("/history", response_model=list[PastReadingOut])
def list_history(
    limit: int = 30,
    session: Session = Depends(get_session),
) -> list[PastReadingOut]:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        return []
    readings = session.exec(
        select(DailyReading)
        .where(DailyReading.profile_id == profile.id)
        .order_by(DailyReading.date_str.desc())
        .limit(limit)
    ).all()

    out: list[PastReadingOut] = []
    for r in readings:
        entry = session.exec(
            select(JournalEntry)
            .where(JournalEntry.profile_id == profile.id)
            .where(JournalEntry.date_str == r.date_str)
            .limit(1)
        ).first()
        out.append(
            PastReadingOut(
                date=r.date_str,
                sintonia=r.sintonia,
                pregunta=r.pregunta,
                cierre=r.cierre,
                source=r.source,
                journal_text=entry.text if entry else None,
            )
        )
    return out
