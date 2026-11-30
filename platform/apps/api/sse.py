"""Server-sent events for answers written as the reader watches."""

from __future__ import annotations

import json
import logging
from typing import Iterable, Iterator

from fastapi.responses import StreamingResponse

logger = logging.getLogger("sadhak.sse")


def event(data: dict) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False, default=str)}\n\n"


def stream(events: Iterable[dict]) -> StreamingResponse:
    """Each dict becomes one `data:` line. A failure mid-way ends the stream with an error event."""

    def body() -> Iterator[str]:
        try:
            for e in events:
                yield event(e)
        except Exception:
            logger.exception("stream failed")
            yield event({"type": "error"})

    return StreamingResponse(
        body(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
