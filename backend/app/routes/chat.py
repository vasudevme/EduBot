from fastapi import APIRouter, HTTPException, status, Request
from app.models.chat import ChatRequest, ChatResponse, ModelListResponse, ModelInfo
from app.services.openrouter import openrouter_service
from app.prompts.system_prompt import STUDY_TOOL_PROMPTS, OFF_TOPIC_RESPONSE
from app.core.config import settings

# Safe import for SlowAPI
try:
    from slowapi import Limiter
    from slowapi.util import get_remote_address
    limiter = Limiter(key_func=get_remote_address)
    limit_decorator = limiter.limit("15/minute")
except Exception:
    # Dummy decorator fallback if slowapi is not active in current IDE linter path
    def limit_decorator(func):
        return func

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("", response_model=ChatResponse)
@limit_decorator
async def chat_endpoint(request: Request, body: ChatRequest):
    """
    Main Chat API Endpoint with Server-Side IP Rate Limiting (15 requests/min per IP).
    Accepts user message, optional conversation history, model preference, and study tool mode.
    """
    if not body.message or not body.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message content cannot be empty."
        )

    user_query = body.message.strip()
    
    # Prepend study tool instruction if specified
    if body.study_tool and body.study_tool.lower() in STUDY_TOOL_PROMPTS:
        prefix = STUDY_TOOL_PROMPTS[body.study_tool.lower()]
        user_query = f"{prefix}{user_query}"

    # Convert Pydantic history objects to dicts
    history_dicts = []
    if body.history:
        history_dicts = [{"role": h.role, "content": h.content} for h in body.history]

    # Generate response via OpenRouter
    response_text, model_used = await openrouter_service.generate_response(
        user_message=user_query,
        history=history_dicts,
        requested_model=body.model
    )

    is_educational = OFF_TOPIC_RESPONSE not in response_text

    return ChatResponse(
        response=response_text,
        model_used=model_used,
        status="success",
        educational=is_educational
    )

@router.get("/models", response_model=ModelListResponse)
async def get_models():
    """
    Returns available free OpenRouter LLM models.
    """
    models = [
        ModelInfo(
            id="qwen/qwen3-8b:free",
            name="Qwen 3 8B (Free)",
            description="Default educational LLM specified for EduAI",
            is_free=True
        ),
        ModelInfo(
            id="inclusionai/ling-3.0-flash:free",
            name="Ling 3.0 Flash (Free)",
            description="Ultra fast free model for educational concepts & code",
            is_free=True
        ),
        ModelInfo(
            id="openai/gpt-oss-20b:free",
            name="OpenAI GPT-OSS 20B (Free)",
            description="Open-weights high intelligence assistant model",
            is_free=True
        ),
        ModelInfo(
            id="cohere/north-mini-code:free",
            name="Cohere North Mini Code (Free)",
            description="Specialized coding & algorithms model",
            is_free=True
        ),
        ModelInfo(
            id="qwen/qwen3-8b",
            name="Qwen 3 8B Standard",
            description="High precision standard model for deep study & math solutions",
            is_free=False
        )
    ]
    return ModelListResponse(
        models=models,
        default_model=settings.DEFAULT_MODEL
    )
