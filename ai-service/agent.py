from graph import agent


def run_agent(user_message: str) -> dict:
    initial_state = {
        "user_message": user_message,
        "reply": "",
        "intent": "",
        "requires_clarification": False,
        "trace": []
    }

    result = agent.invoke(initial_state)

    return {
        "reply": result["reply"],
        "intent": result["intent"],
        "requires_clarification": result["requires_clarification"],
        "trace": result["trace"]
    }