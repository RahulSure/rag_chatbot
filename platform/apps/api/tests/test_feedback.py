"""Feedback, usage events and the admin trial views. Run from platform/: python -m pytest apps/api/tests -q"""

from __future__ import annotations

import json
from datetime import datetime, timedelta

import mongomock
import pytest
from fastapi.testclient import TestClient

from apps.api import deps
from apps.api.main import app
from apps.api.routers import feedback as fb


@pytest.fixture(autouse=True)
def db(monkeypatch):
    client = mongomock.MongoClient()
    monkeypatch.setattr(deps, "get_mongo_client", lambda: client)
    monkeypatch.setattr(deps, "ADMIN_SECRET", "s3cret")
    fb.feedback_limiter._store.clear()
    fb.events_limiter._store.clear()
    return client


def test_feedback_on_an_answer_is_stored(db):
    c = TestClient(app)
    r = c.post("/feedback", json={"kind": "answer", "rating": "down", "message": "missing method", "question": "Q", "answer": "A"})
    assert r.status_code == 201 and r.json()["ok"]
    items = c.get("/admin/feedback", headers={"X-Admin-Secret": "s3cret"}).json()
    assert items["down"] == 1 and items["items"][0]["message"] == "missing method"


def test_empty_feedback_is_ignored():
    assert TestClient(app).post("/feedback", json={"kind": "site"}).json()["ok"] is False


def test_admin_views_need_the_secret():
    c = TestClient(app)
    assert c.get("/admin/feedback").status_code == 401
    assert c.get("/admin/usage").status_code == 401


def test_events_arrive_as_plain_text_beacons(db):
    body = json.dumps({"visitor": "visitor-abc123", "events": [{"name": "page_view", "path": "/kundli?x=1"}, {"name": "kundli_made"}]})
    r = TestClient(app).post("/events", content=body, headers={"Content-Type": "text/plain"})
    assert r.status_code == 204
    usage = TestClient(app).get("/admin/usage", headers={"X-Admin-Secret": "s3cret"}).json()
    assert usage["visitors"] == 1
    assert usage["pages"] == [{"path": "/kundli", "views": 1}]
    assert usage["actions"] == [{"name": "kundli_made", "count": 1}]


@pytest.mark.parametrize("bad", [
    {"visitor": "x", "events": [{"name": "page_view"}]},
    {"visitor": "visitor-abc123", "events": [{"name": "Bad Name!"}]},
    {"visitor": "visitor-abc123", "events": []},
])
def test_bad_events_are_rejected(bad):
    assert TestClient(app).post("/events", content=json.dumps(bad)).status_code == 422


def test_returning_visitors_are_those_seen_on_two_days():
    now = datetime(2026, 11, 30, 12)
    ev = lambda v, d: {"name": "page_view", "path": "/", "visitor": v, "ts": now - timedelta(days=d)}  # noqa: E731
    s = fb.usage_summary([ev("a", 0), ev("a", 2), ev("b", 0), ev("b", 0)], 7, now)
    assert s["visitors"] == 2 and s["returning"] == 1
    assert s["per_day"][-1] == {"day": "2026-11-30", "visitors": 2}
