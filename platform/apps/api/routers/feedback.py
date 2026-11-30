"""
Feedback and usage.

`POST /feedback` takes a thumbs up or down on an answer, or a note about the site.
`POST /events` records page views and a few named actions (a Kundli made, a report
downloaded) against a random visitor id kept in the browser: no IP address, no
cookies, nothing that names the person unless they are signed in. The admin views
summarise both, so a trial can answer "did people come back, and what did they use?"
"""

from __future__ import annotations

import re
from collections import Counter, defaultdict
from datetime import datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field, ValidationError, field_validator

from apps.api.auth import get_current_user_optional
from apps.api.deps import get_db, require_admin
from apps.api.middleware import QueryRateLimiter

router = APIRouter(tags=["Feedback"])

feedback_limiter = QueryRateLimiter(max_requests=20, max_requests_user=40, window_minutes=30, ban_hours=1)
events_limiter = QueryRateLimiter(max_requests=600, window_minutes=30, ban_hours=1)

_NAME = re.compile(r"^[a-z][a-z0-9_]{1,39}$")
_VISITOR = re.compile(r"^[A-Za-z0-9_-]{8,64}$")


class FeedbackIn(BaseModel):
    kind: Literal["answer", "remedy", "site"]
    rating: Literal["up", "down"] | None = None
    message: str = Field("", max_length=2000)
    page: str = Field("", max_length=200)
    question: str = Field("", max_length=1500, description="What was asked, for feedback on an answer")
    answer: str = Field("", max_length=8000)
    lang: str = Field("", max_length=8)
    visitor: str = Field("", max_length=64)


@router.post("/feedback", status_code=201, dependencies=[Depends(feedback_limiter)])
def send_feedback(req: FeedbackIn, user: dict | None = Depends(get_current_user_optional)):
    if not req.rating and not req.message.strip():
        return {"ok": False}
    doc = req.model_dump()
    doc["message"] = req.message.strip()
    doc["ts"] = datetime.utcnow()
    if user is not None:
        doc.update(user_id=user["_id"], email=user.get("email", ""), name=user.get("name"))
    get_db()["feedback"].insert_one(doc)
    return {"ok": True}


class EventIn(BaseModel):
    name: str
    path: str = Field("", max_length=200)
    props: dict[str, str | int | float | bool] = Field(default_factory=dict)

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        if not _NAME.match(v):
            raise ValueError("bad event name")
        return v

    @field_validator("props")
    @classmethod
    def _props(cls, v: dict) -> dict:
        if len(v) > 6:
            raise ValueError("too many props")
        return {k[:30]: (x[:120] if isinstance(x, str) else x) for k, x in v.items()}


class EventsIn(BaseModel):
    visitor: str
    lang: str = Field("", max_length=8)
    events: list[EventIn] = Field(..., min_length=1, max_length=25)

    @field_validator("visitor")
    @classmethod
    def _visitor(cls, v: str) -> str:
        if not _VISITOR.match(v):
            raise ValueError("bad visitor id")
        return v


@router.post("/events", status_code=204, dependencies=[Depends(events_limiter)])
async def record_events(request: Request, user: dict | None = Depends(get_current_user_optional)):
    # Sent with navigator.sendBeacon as text/plain (a JSON content type would need a preflight
    # the beacon cannot make), so the body is parsed here rather than by FastAPI.
    raw = await request.body()
    if len(raw) > 20_000:
        raise HTTPException(status_code=413, detail="Too many events")
    try:
        req = EventsIn.model_validate_json(raw)
    except ValidationError as exc:
        raise HTTPException(status_code=422, detail=exc.errors(include_url=False, include_context=False)) from None
    now = datetime.utcnow()
    docs = [
        {
            "name": e.name,
            "path": e.path.split("?")[0],
            "props": e.props,
            "visitor": req.visitor,
            "user_id": user["_id"] if user is not None else None,
            "lang": req.lang,
            "ts": now,
        }
        for e in req.events
    ]
    get_db()["events"].insert_many(docs, ordered=False)


# ── Admin ──────────────────────────────────────────────────────────────────────

@router.get("/admin/feedback", dependencies=[Depends(require_admin)])
def list_feedback(limit: int = Query(100, ge=1, le=500), kind: str | None = None):
    match = {"kind": kind} if kind else {}
    items = []
    for d in get_db()["feedback"].find(match).sort("ts", -1).limit(limit):
        items.append({
            "id": str(d["_id"]),
            "kind": d.get("kind"),
            "rating": d.get("rating"),
            "message": d.get("message", ""),
            "page": d.get("page", ""),
            "question": d.get("question", ""),
            "answer": (d.get("answer") or "")[:1200],
            "who": d.get("name") or d.get("email") or "",
            "ts": d["ts"].isoformat() + "Z",
        })
    totals = Counter((d.get("kind"), d.get("rating")) for d in get_db()["feedback"].find(match, {"kind": 1, "rating": 1}))
    return {
        "items": items,
        "up": sum(n for (_, r), n in totals.items() if r == "up"),
        "down": sum(n for (_, r), n in totals.items() if r == "down"),
        "notes": sum(1 for i in items if i["message"]),
    }


def usage_summary(events: list[dict], days: int, today: datetime) -> dict:
    """Visitors per day, how many came back on another day, and what they used."""
    day_of = lambda ts: ts.strftime("%Y-%m-%d")  # noqa: E731
    visitors_by_day: dict[str, set[str]] = defaultdict(set)
    days_by_visitor: dict[str, set[str]] = defaultdict(set)
    signed_in: set[str] = set()
    pages: Counter = Counter()
    actions: Counter = Counter()
    for e in events:
        d = day_of(e["ts"])
        v = e["visitor"]
        visitors_by_day[d].add(v)
        days_by_visitor[v].add(d)
        if e.get("user_id"):
            signed_in.add(v)
        if e["name"] == "page_view":
            pages[e.get("path") or "/"] += 1
        else:
            actions[e["name"]] += 1

    series = []
    for i in range(days - 1, -1, -1):
        d = day_of(today - timedelta(days=i))
        series.append({"day": d, "visitors": len(visitors_by_day.get(d, ()))})
    visitors = len(days_by_visitor)
    returning = sum(1 for s in days_by_visitor.values() if len(s) >= 2)
    return {
        "days": days,
        "visitors": visitors,
        "returning": returning,
        "signed_in": len(signed_in),
        "per_day": series,
        "pages": [{"path": p, "views": n} for p, n in pages.most_common(15)],
        "actions": [{"name": a, "count": n} for a, n in actions.most_common()],
    }


@router.get("/admin/usage", dependencies=[Depends(require_admin)])
def usage(days: int = Query(14, ge=1, le=90)):
    today = datetime.utcnow()
    since = (today - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)
    events = list(get_db()["events"].find(
        {"ts": {"$gte": since}}, {"name": 1, "path": 1, "visitor": 1, "user_id": 1, "ts": 1, "_id": 0}
    ))
    return usage_summary(events, days, today)
