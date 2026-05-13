"""Natal chart read-only endpoint."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import BirthProfile, NatalChart

router = APIRouter(prefix="/chart", tags=["chart"])


class ChartOut(BaseModel):
    profile_id: str
    planets: dict
    houses: dict
    aspects: list
    computed_at: str


@router.get("", response_model=ChartOut)
def get_chart(session: Session = Depends(get_session)) -> ChartOut:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        raise HTTPException(status_code=404, detail="No birth profile set up")
    chart = session.exec(
        select(NatalChart).where(NatalChart.profile_id == profile.id).limit(1)
    ).first()
    if not chart:
        raise HTTPException(status_code=404, detail="No natal chart computed yet")
    return ChartOut(
        profile_id=profile.id,
        planets=json.loads(chart.planets_json),
        houses=json.loads(chart.houses_json),
        aspects=json.loads(chart.aspects_json),
        computed_at=chart.computed_at.isoformat(),
    )
