from pydantic import BaseModel, Field
from typing import Optional


class ShoppingRequest(BaseModel):
    message: str = Field(..., min_length=1)
    conversation_id: Optional[str] = None
    conversation_history: list[dict] = Field(default_factory=list)
    requirements: dict = Field(default_factory=dict)
    products: list[dict] = Field(default_factory=list)


class AgentResponse(BaseModel):
    reply: str
    intent: str
    requires_clarification: bool = False
    trace: list[str] = Field(default_factory=list)
    category: str = ""
    budget: int = 0
    brand: str = ""
    use_case: str = ""
    preferences: list[str] = Field(default_factory=list)
    visual_prompt: str = ""