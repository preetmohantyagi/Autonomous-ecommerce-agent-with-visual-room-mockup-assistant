from pydantic import BaseModel, Field
from typing import Optional


class ShoppingRequest(BaseModel):
    message: str = Field(..., min_length=1)
    conversation_id: Optional[str] = None


class AgentResponse(BaseModel):
    reply: str
    intent: str
    requires_clarification: bool = False
    trace: list[str] = []