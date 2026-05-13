"""Espejo reflection endpoint. Created or replaced by the frontend after Codex returns."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from app.database import get_session
from app.models import JournalEntry, Reflection

router = APIRouter(prefix="/reflection", tags=["reflection"])


class ReflectionInput(BaseModel):
    journal_entry_id: str
    text: str = Field(min_length=1, max_length=4000)
    source: str = "codex"


class ReflectionOut(BaseModel):
    id: str
    journal_entry_id: str
    text: str
    source: str


@router.post("", response_model=ReflectionOut)
def upsert_reflection(
    body: ReflectionInput,
    session: Session = Depends(get_session),
) -> ReflectionOut:
    entry = session.get(JournalEntry, body.journal_entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    existing = session.exec(
        select(Reflection)
        .where(Reflection.journal_entry_id == body.journal_entry_id)
        .limit(1)
    ).first()
    if existing:
        existing.text = body.text
        existing.source = body.source
        session.add(existing)
        session.commit()
        session.refresh(existing)
        return ReflectionOut(
            id=existing.id,
            journal_entry_id=existing.journal_entry_id,
            text=existing.text,
            source=existing.source,
        )

    refl = Reflection(
        journal_entry_id=body.journal_entry_id,
        text=body.text,
        source=body.source,
    )
    session.add(refl)
    session.commit()
    session.refresh(refl)
    return ReflectionOut(
        id=refl.id,
        journal_entry_id=refl.journal_entry_id,
        text=refl.text,
        source=refl.source,
    )
