import httpx
import logging
from typing import List, Dict, Any, Tuple
from app.core.config import settings
from app.prompts.system_prompt import SYSTEM_PROMPT

logger = logging.getLogger("eduai.openrouter")
logging.basicConfig(level=logging.INFO)

class OpenRouterService:
    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = settings.OPENROUTER_BASE_URL
        self.default_model = settings.DEFAULT_MODEL
        self.fallback_models = settings.FALLBACK_MODELS

    def _get_headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": settings.HTTP_REFERER,
            "X-Title": settings.X_TITLE,
            "Content-Type": "application/json"
        }

    async def generate_response(
        self, 
        user_message: str, 
        history: List[Dict[str, str]] = None,
        requested_model: str = None
    ) -> Tuple[str, str]:
        """
        Sends a request to OpenRouter API. Try requested/default model first, then fallback models if needed.
        Returns tuple of (response_text, model_used).
        """
        # Prepare messages payload
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        
        # Append history if present
        if history:
            for msg in history:
                if msg.get("role") in ["user", "assistant"]:
                    messages.append({"role": msg["role"], "content": msg["content"]})
        
        # Append current user message
        messages.append({"role": "user", "content": user_message})

        # Build candidate model list
        candidate_models = []
        if requested_model and requested_model.strip():
            candidate_models.append(requested_model.strip())
        if self.default_model not in candidate_models:
            candidate_models.append(self.default_model)
        for fb in self.fallback_models:
            if fb not in candidate_models:
                candidate_models.append(fb)

        # Check API Key validity
        if not self.api_key or self.api_key.strip() == "" or "your_openrouter_api_key" in self.api_key.lower():
            logger.warning("No valid OpenRouter API key found in settings. Returning diagnostic message.")
            return (
                "⚠️ **OpenRouter API Key Missing**: Please configure a valid `OPENROUTER_API_KEY` in `backend/.env` file.\n\n"
                "You can get a free key at [OpenRouter.ai](https://openrouter.ai/).",
                "system-config"
            )

        last_exception = None

        async with httpx.AsyncClient(timeout=45.0) as client:
            for model in candidate_models:
                try:
                    logger.info(f"Attempting OpenRouter request with model: {model}")
                    payload = {
                        "model": model,
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 2048,
                    }

                    response = await client.post(
                        f"{self.base_url}/chat/completions",
                        headers=self._get_headers(),
                        json=payload
                    )

                    if response.status_code == 200:
                        data = response.json()
                        if "choices" in data and len(data["choices"]) > 0:
                            content = data["choices"][0]["message"]["content"]
                            logger.info(f"Successfully received response from model: {model}")
                            return content, model
                        else:
                            logger.warning(f"Model {model} returned 200 OK but empty choices array.")
                    
                    elif response.status_code == 429:
                        logger.warning(f"Rate limited (429) on model {model}. Trying fallback...")
                    elif response.status_code == 401:
                        error_detail = response.text
                        logger.error(f"Unauthorized (401) on OpenRouter API: {error_detail}")
                        return (
                            "❌ **OpenRouter Authentication Failed**: Invalid or expired API Key in `backend/.env`. Please check your `OPENROUTER_API_KEY`.",
                            model
                        )
                    else:
                        logger.warning(f"OpenRouter model {model} returned status {response.status_code}: {response.text}")

                except httpx.TimeoutException as te:
                    logger.warning(f"Timeout connecting to OpenRouter for model {model}: {te}")
                    last_exception = te
                except Exception as e:
                    logger.error(f"Error calling model {model}: {str(e)}")
                    last_exception = e

        # If all candidates fail
        err_msg = f"Unable to reach OpenRouter models after trying: {', '.join(candidate_models)}. Please try again in a few moments."
        if last_exception:
            err_msg += f" (Details: {str(last_exception)})"
        return err_msg, candidate_models[0]

openrouter_service = OpenRouterService()
