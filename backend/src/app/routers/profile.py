"""Birth profile endpoints. One profile per install."""

from __future__ import annotations

import json
from datetime import date as date_cls, datetime
from typing import Optional
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from app.database import get_session
from app.ephemeris import compute_natal_chart
from app.geocoding import GeocodeError, geocode_place_search
from app.models import BirthProfile, DailyReading, NatalChart

router = APIRouter(prefix="/profile", tags=["profile"])


class GeocodeResponse(BaseModel):
    label: str
    latitude: float
    longitude: float
    timezone: str


class ProfileInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    birth_date: date_cls
    birth_time: str = Field(pattern=r"^[0-2][0-9]:[0-5][0-9]$")
    birth_place_label: str = Field(min_length=1, max_length=240)
    latitude: float
    longitude: float
    timezone: str = Field(min_length=1, max_length=80)


class ProfileOut(BaseModel):
    id: str
    name: str
    birth_date: str
    birth_time: str
    birth_place_label: str
    latitude: float
    longitude: float
    timezone: str
    has_chart: bool


def _profile_out(profile: BirthProfile, has_chart: bool) -> ProfileOut:
    return ProfileOut(
        id=profile.id,
        name=profile.name,
        birth_date=profile.birth_date_local.isoformat(),
        birth_time=profile.birth_time_local,
        birth_place_label=profile.birth_place_label,
        latitude=profile.birth_lat,
        longitude=profile.birth_lon,
        timezone=profile.birth_tz,
        has_chart=has_chart,
    )


@router.get("/place-search", response_model=list[GeocodeResponse])
def place_search(q: str, limit: int = 5) -> list[GeocodeResponse]:
    cleaned = q.strip()
    if len(cleaned) < 3:
        return []
    try:
        hits = geocode_place_search(cleaned, limit=max(1, min(limit, 8)))
    except GeocodeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return [GeocodeResponse(**h) for h in hits]


@router.get("", response_model=Optional[ProfileOut])
def get_profile(session: Session = Depends(get_session)) -> Optional[ProfileOut]:
    profile = session.exec(select(BirthProfile).limit(1)).first()
    if not profile:
        return None
    chart = session.exec(
        select(NatalChart).where(NatalChart.profile_id == profile.id).limit(1)
    ).first()
    return _profile_out(profile, has_chart=chart is not None)


@router.post("", response_model=ProfileOut)
def upsert_profile(
    body: ProfileInput,
    session: Session = Depends(get_session),
) -> ProfileOut:
    try:
        hh, mm = body.birth_time.split(":")
        local_dt = datetime(
            body.birth_date.year,
            body.birth_date.month,
            body.birth_date.day,
            int(hh),
            int(mm),
            tzinfo=ZoneInfo(body.timezone),
        )
        utc_dt = local_dt.astimezone(ZoneInfo("UTC"))
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid birth datetime or timezone: {exc}",
        ) from exc

    try:
        chart = compute_natal_chart(utc_dt, body.latitude, body.longitude)
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"Chart computation failed: {exc}"
        ) from exc

    profile = session.exec(select(BirthProfile).limit(1)).first()
    if profile is None:
        profile = BirthProfile(
            name=body.name,
            birth_datetime_utc=utc_dt,
            birth_date_local=body.birth_date,
            birth_time_local=body.birth_time,
            birth_place_label=body.birth_place_label,
            birth_lat=body.latitude,
            birth_lon=body.longitude,
            birth_tz=body.timezone,
        )
    else:
        profile.name = body.name
        profile.birth_datetime_utc = utc_dt
        profile.birth_date_local = body.birth_date
        profile.birth_time_local = body.birth_time
        profile.birth_place_label = body.birth_place_label
        profile.birth_lat = body.latitude
        profile.birth_lon = body.longitude
        profile.birth_tz = body.timezone
        profile.updated_at = datetime.utcnow()
    session.add(profile)
    session.commit()
    session.refresh(profile)

    existing_chart = session.exec(
        select(NatalChart).where(NatalChart.profile_id == profile.id)
    ).first()
    if existing_chart:
        session.delete(existing_chart)
        session.commit()
    natal = NatalChart(
        profile_id=profile.id,
        planets_json=json.dumps(chart["planets"]),
        houses_json=json.dumps(chart["houses"]),
        aspects_json=json.dumps(chart["aspects"]),
    )
    session.add(natal)

    # Invalidate any pending readings: data they cached is now stale.
    pending = session.exec(
        select(DailyReading).where(DailyReading.profile_id == profile.id)
    ).all()
    for r in pending:
        session.delete(r)
    session.commit()

    return _profile_out(profile, has_chart=True)
