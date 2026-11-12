from graph import agent


def run_agent(user_message: str, conversation_history: list = None, requirements: dict = None, products: list = None) -> dict:
    
    initial_state = {
        "user_message": user_message,
        "conversation_history": conversation_history or [],
        "products": [],
        "requirements": requirements or {},
        "reply": "",
        "intent": "",
        "requires_clarification": False,
        "trace": [],
        "category": result.get("category", ""),
        "budget": result.get("budget", 0),
        "brand": result.get("brand", ""),
        "use_case": result.get("use_case", ""),
        "preferences": result.get("preferences", []),
    }
    initial_state.update(requirements or {})
    initial_state["products"] = products or []

    result = agent.invoke(initial_state)

    return {
        "reply": result["reply"],
        "intent": result["intent"],
        "requires_clarification": result["requires_clarification"],
        "trace": result["trace"],
        "visual_prompt": result.get("visual_prompt", ""),
    }