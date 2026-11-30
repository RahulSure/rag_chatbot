"""
Switch words and remedies.

`POST /switchwords/ask` is the remedies page: the user describes what they are
going through and Sadhak answers from the remedy library alone (switch words,
Bach flower remedies, sacred sounds, Reiki, affirmations), every switch word
checked against its source. `GET /switchwords` is the older meaning search.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from apps.api import sse
from apps.api.middleware import query_rate_limiter
from services.ganga.moderation import _CRISIS

router = APIRouter(prefix="/switchwords", tags=["Switch words"])

CRISIS_REPLY = {
    "en": ("What you are carrying sounds very heavy, and you deserve real support right now. Please talk to someone today: "
           "in India, call Tele-MANAS on 14416 (free, any hour), or 112 in an emergency. Elsewhere, call your local "
           "emergency number. When you feel steadier, Sadhak is here, and so are gentle practices for peace."),
    "hi": ("आप जो उठा रहे हैं वह बहुत भारी लगता है, और आपको अभी वास्तविक सहारे की ज़रूरत है। कृपया आज ही किसी से बात करें: "
           "भारत में टेली-मानस 14416 (निःशुल्क, किसी भी समय) या आपात स्थिति में 112 पर कॉल करें। जब मन थोड़ा स्थिर हो, "
           "साधक यहाँ है, और शांति के सरल उपाय भी।"),
}


class RemedyAsk(BaseModel):
    question: str = Field(..., min_length=3, max_length=1500)
    history: str = Field("", max_length=6000, description="Earlier turns on this page, so a follow-up keeps its context")


def _crisis_reply(question: str) -> str | None:
    if not _CRISIS.search(question):
        return None
    hindi = sum("ऀ" <= c <= "ॿ" for c in question) > len(question) * 0.2
    return CRISIS_REPLY["hi" if hindi else "en"]


@router.post("/ask", dependencies=[Depends(query_rate_limiter)])
def ask_for_remedy(req: RemedyAsk):
    """Sadhak's answer to what the user is going through, from the remedy library only."""
    question = req.question.strip()
    if crisis := _crisis_reply(question):
        return {"answer": crisis, "crisis": True}
    from rag.answer import answer_remedy

    answer, _sources = answer_remedy(question, req.history.strip())
    return {"answer": answer, "crisis": False}


@router.post("/ask/stream", dependencies=[Depends(query_rate_limiter)])
def ask_for_remedy_streaming(req: RemedyAsk):
    """The same answer as server-sent events: `status`, `text` (all that may be shown so far), then `done`."""
    question = req.question.strip()

    def events():
        if crisis := _crisis_reply(question):
            yield {"type": "done", "answer": crisis, "crisis": True}
            return
        from rag.answer import stream_remedy

        for kind, value in stream_remedy(question, req.history.strip()):
            if kind == "final":
                yield {"type": "done", "answer": value[0], "crisis": False}
            elif kind == "status":
                yield {"type": "status", "stage": value}
            else:
                yield {"type": "text", "text": value}

    return sse.stream(events())


@router.get("")
def find_switch_words(q: str = Query(..., min_length=2, max_length=200), limit: int = Query(8, ge=1, le=20)):
    """Posts that speak to the need in `q`, each with the switch words it gives, exactly as written."""
    from rag.switchwords import search

    return search(q, limit)
