from typing import TypedDict


class AgentState(TypedDict):
    user_message: str
    reply: str
    intent: str
    requires_clarification: bool
    trace: list[str]