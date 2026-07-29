import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "EduAI Educational Chatbot API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # OpenRouter Config
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"

    # Supabase Config
    SUPABASE_URL: str = ""
    SUPABASE_PUBLISHABLE_KEY: str = ""
    SUPABASE_SECRET_KEY: str = ""
    SUPABASE_JWKS_URL: str = ""
    
    # Model Configurations
    DEFAULT_MODEL: str = "qwen/qwen3-8b:free"
    FALLBACK_MODELS: List[str] = [
        "qwen/qwen3-8b",
        "inclusionai/ling-3.0-flash:free",
        "openai/gpt-oss-20b:free",
        "cohere/north-mini-code:free",
        "google/gemma-4-31b-it:free",
        "deepseek/deepseek-r1-0528:free",
        "meta-llama/llama-3.3-8b-instruct:free"
    ]
    
    # Strict Production CORS Settings (No wildcard '*')
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]
    
    # App Settings
    HTTP_REFERER: str = "http://localhost:5173"
    X_TITLE: str = "EduAI Education Assistant"

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
