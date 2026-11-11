from langgraph.graph import StateGraph, START, END
from state import AgentState
from nodes import understand_request, extract_requirements, generate_response


def build_agent():
    workflow = StateGraph(AgentState)

    workflow.add_node("understand_request", understand_request)
    workflow.add_node("generate_response", generate_response)
    workflow.add_node("extract_requirements", extract_requirements)

    workflow.add_edge(START, "understand_request")
    workflow.add_edge("understand_request", "extract_requirements")
    workflow.add_edge("extract_requirements", "generate_response")
    workflow.add_edge("generate_response", END)

    return workflow.compile()


agent = build_agent()