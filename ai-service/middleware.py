import secrets
from fastapi import Request
from fastapi.responses import JSONResponse
from settings import settings

async def verify_internal_key(request: Request, call_next):
    if request.url.path in ["/", "/health", "/docs", "/openapi.json"]:
        return await call_next(request)

    provided_key = request.headers.get("X-Internal-Key", "")
    actual_key = settings.INTERNAL_API_KEY.get_secret_value()

    if not secrets.compare_digest(provided_key, actual_key):
        return JSONResponse(
        status_code=401,
        content={"detail": "Unauthorized AI service request"}
)

    return await call_next(request)