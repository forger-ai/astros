"""Journal entry endpoints. One entry per (profile, date)."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from app.database import get_session
from app.models import BirthProfile, JournalEntry, NatalChart, Reflection
from app.serializers import (
    natal_context_for_reflection,
    recent_entries_for_reflection,
)

router = APIRouter(prefix="/journal", tags=["journal"])


class JournalInput(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    text: str = Field(min_length=1, max_length=4000)


class ReflectionPromptContext(BaseModel):
    todayEntry: str
    recentEntries: str
    natalContext: str


class JournalOut(BaseModel):
    id: str
    date: str
    text: str
    reflection: Optional[str] = None
    reflection_source: Optional[str] = None
    reflection_prompt_context: ReflectionPromptContext


def _reflection_prompt_context(
    entry: JournalEntry,
    recent: list[JournalEntry],
    chart: Optional[NatalChart],
) -> ReflectionPromptContext:
    chart_dict = (
        {
            "planets": json.loads(chart.planets_json),
            "houses": json.loads(chart.houses_json),
            "aspects": json.loads(chart.aspects_json),
        }
        if chart
        else {"planets": {}, "houses": {"ascendant": {"sign": "?"}, "midheaven": {"sign": "?"}}, "aspects": []}
    )
    recent_dicts = [{"date": e.date_str, "text": e.text} for e in recent]
    return ReflectionPromptContext(
        todayEntry=entry.text,
        recentEntries=recent_entries_for_reflection(recent_dicts),
        natalContext=natal_context_for_reflection(chart_dict),
    )


def _entry_to_out(session: Session, entry: JournalEntry) -> JournalOut:
    refl = session.exec(
        select(Reflection).where(Reflection.journal_entry_id == entry.id).limit(1)
    ).first()
    recent = session.exec(
        select(JournalEntry)
        .where(JournalEntry.profile_id == entry.profile_id)
        .where(JournalEntry.id != entry.id)
        .order_by(JournalEntry.date_str.desc())
        .limit(8)
    ).all()
    chart = session.exec(
        select(NatalChart).where(NatalChart.profile_id == entry.profile_id).limit(1)
    ).first()
    return JournalOut(
        id=entry.id,
        date=entry.date_str,
        text=entry.text,
        reflection=refl.text if refl else None,
        reflection_source=refl.source if refl else None,
        reflection_prompt_context=_reflection_prompt_context(entry, recent, chart),
    )


@router.get("", response_model=Optional[JournalOut])
def get_journal(
    date: str,
    session: Session = Depends(get_session),
) -> Optional[JournalOut]:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        return None
    entry = session.exec(
        select(JournalEntry)
        .where(JournalEntry.profile_id == profile.id)
        .where(JournalEntry.date_str == date)
        .limit(1)
    ).first()
    if not entry:
        return None
    return _entry_to_out(session, entry)


@router.post("", response_model=JournalOut)
def upsert_journal(
    body: JournalInput,
    session: Session = Depends(get_session),
) -> JournalOut:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        raise HTTPException(
            status_code=404, detail="Complete the birth profile first"
        )
    entry = session.exec(
        select(JournalEntry)
        .where(JournalEntry.profile_id == profile.id)
        .where(JournalEntry.date_str == body.date)
        .limit(1)
    ).first()
    if entry is None:
        entry = JournalEntry(
            profile_id=profile.id,
            date_str=body.date,
            text=body.text,
        )
    else:
        entry.text = body.text
        entry.updated_at = datetime.utcnow()
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return _entry_to_out(session, entry)
