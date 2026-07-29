from typing import List, Optional
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    role: str = Field(..., description="Role of the message author: 'user', 'assistant', or 'system'")
    content: str = Field(..., description="Content of the message")

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="User's query message")
    history: Optional[List[ChatMessage]] = Field(default_factory=list, description="Previous conversation history")
    model: Optional[str] = Field(default=None, description="Optional model override")
    study_tool: Optional[str] = Field(default=None, description="Optional study tool mode (explain, notes, quiz, flashcards, step_by_step, simplify, summarize)")

class ChatResponse(BaseModel):
    response: str = Field(..., description="AI generated response text")
    model_used: str = Field(..., description="The OpenRouter model that fulfilled the request")
    status: str = Field(default="success", description="Status of the request")
    educational: bool = Field(default=True, description="Whether the request was classified as educational")

class ModelInfo(BaseModel):
    id: str
    name: str
    description: str
    is_free: bool = True

class ModelListResponse(BaseModel):
    models: List[ModelInfo]
    default_model: str
