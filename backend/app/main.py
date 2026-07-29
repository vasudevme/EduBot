import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.routes.chat import router as chat_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("eduai")

# Safe import for SlowAPI Rate Limiter
try:
    from slowapi import Limiter
    from slowapi.util import get_remote_address
    from slowapi.errors import RateLimitExceeded
    
    limiter = Limiter(key_func=get_remote_address)
    HAS_SLOWAPI = True
except Exception as e:
    logger.warning(f"SlowAPI rate limiter not loaded in current environment context: {e}")
    limiter = None
    HAS_SLOWAPI = False
    RateLimitExceeded = Exception

# Custom Rate Limit Exceeded Handler (Returns user-friendly HTTP 429 JSON)
async def custom_rate_limit_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=429,
        content={
            "detail": "Rate limit exceeded (15 requests per minute). Please wait a moment before sending another message.",
            "error": str(exc)
        }
    )

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="FastAPI Backend for EduAI Educational Chatbot powered by OpenRouter"
)

if HAS_SLOWAPI and limiter:
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, custom_rate_limit_handler)

# Enable CORS (Restricted to specific trusted origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Register Router
app.include_router(chat_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "openrouter_configured": bool(settings.OPENROUTER_API_KEY and len(settings.OPENROUTER_API_KEY) > 5),
        "rate_limiter_active": HAS_SLOWAPI
    }

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception occurred: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal server error occurred.",
            "error": str(exc)
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
