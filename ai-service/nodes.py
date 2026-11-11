from state import AgentState
from llm import llm
from langchain_core.messages import SystemMessage, HumanMessage
from prompts import SYSTEM_PROMPT


def understand_request(state: AgentState):
    messages = [
        SystemMessage(content="""
        Analyze the user's message and identify their intent.

        Return only one of these categories:
        - shopping
        - product_comparison
        - general_question
        - other
        """),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)

    intent = response.content.strip().lower()

    valid_intents = [
        "shopping",
        "product_comparison",
        "general_question",
        "other"
    ]

    if intent not in valid_intents:
        intent = "other"

    return {
        "intent": intent,
        "trace": state.get("trace", []) + ["User intent identified"]
    }
    
    
    
def generate_response(state: AgentState):
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)

    return {
        "reply": response.content,
        "requires_clarification": False,
        "trace": state.get("trace", []) + ["AI response generated"]
    }