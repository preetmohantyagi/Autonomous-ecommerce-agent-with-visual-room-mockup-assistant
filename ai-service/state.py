from typing import TypedDict


class AgentState(TypedDict):
    user_message: str
    conversation_history: list[dict]
    category: str
    budget: int
    brand: str
    use_case: str
    preferences: list[str]
    products: list[dict]
    reply: str
    intent: str
    requires_clarification: bool
    trace: list[str]
    visual_prompt: str