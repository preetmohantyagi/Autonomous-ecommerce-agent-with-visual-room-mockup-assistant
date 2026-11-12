from langgraph.graph import StateGraph, START, END
from state import AgentState
from nodes import understand_request, extract_requirements, generate_response,prepare_visual_prompt


def build_agent():
    workflow = StateGraph(AgentState)

    workflow.add_node("understand_request", understand_request)
    workflow.add_node("generate_response", generate_response)
    workflow.add_node("extract_requirements", extract_requirements)
    workflow.add_node("prepare_visual_prompt", prepare_visual_prompt)

    workflow.add_edge(START, "understand_request")
    workflow.add_edge("understand_request", "extract_requirements")
    workflow.add_edge("extract_requirements", "generate_response")
    workflow.add_conditional_edges(
    "generate_response",
    route_after_response,
    {
        "prepare_visual_prompt": "prepare_visual_prompt",
        "end": END,
    }
)
    workflow.add_edge("prepare_visual_prompt", END)

    return workflow.compile()

def route_after_response(state: AgentState):
    if state.get("intent") == "room_visualization":
        return "prepare_visual_prompt"

    return "end"

agent = build_agent()