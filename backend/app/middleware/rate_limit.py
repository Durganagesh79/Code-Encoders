import time
from collections import defaultdict, deque
from typing import Deque, Dict
from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    """Simple per-IP rate limiter for API protection."""

    def __init__(self, max_requests_per_minute: int = 30):
        self.max_requests = max_requests_per_minute
        self.hits: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, request: Request) -> None:
        if self.max_requests <= 0:
            return
        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        window_start = now - 60.0
        queue = self.hits[client_ip]
        while queue and queue[0] < window_start:
            queue.popleft()
        if len(queue) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "code": "RATE_LIMITED",
                    "message": "Too many requests. Please wait a minute before trying again.",
                },
            )
        queue.append(now)

