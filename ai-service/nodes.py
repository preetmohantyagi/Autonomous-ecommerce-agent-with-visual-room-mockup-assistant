
import json

from state import AgentState
from llm import llm
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from prompts import SYSTEM_PROMPT

def get_conversation_messages(state: AgentState):
    return [
        HumanMessage(content=msg["content"])
        if msg["role"] == "user"
        else AIMessage(content=msg["content"])
        for msg in state.get("conversation_history", [])
    ]


def understand_request(state: AgentState):
    messages = [
        SystemMessage(content="""
Analyze the user's message and identify their intent.

Return only one category:
- shopping
- product_comparison
- room_visualization
- general_question
- other

Return only the category name.
"""),
        *get_conversation_messages(state),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)

    intent = response.content.strip().lower()

    valid_intents = [
        "shopping",
        "product_comparison",
        "general_question",
        "other",
        "room_visualization"
    ]

    if intent not in valid_intents:
        intent = "other"

    return {
        "intent": intent,
        "trace": state.get("trace", []) + ["User intent identified"]
    }



def extract_requirements(state: AgentState):
    messages = [
        SystemMessage(content=f"""
Extract shopping requirements from the conversation.

Return ONLY valid JSON with these fields:
{{
    "category": "product category or empty string",
    "budget": 0,
    "brand": "brand or empty string",
    "use_case": "intended use or empty string",
    "preferences": []
}}

Rules:
- Budget must be an integer in INR, not paise.
- Use 0 if no budget is mentioned.
- Use empty strings when information is missing.
- Use conversation history to understand follow-up messages.
- Never invent user preferences.
- Return only JSON, without markdown.
- Preserve previously extracted values unless the user explicitly changes them.
- Merge new information from the current message with existing requirements.
- Never replace a known value with an empty value.

Existing requirements:
{state.get("requirements", {})}
"""),
        *get_conversation_messages(state),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)
    requirements = json.loads(response.content)

    return {
        "category": requirements.get("category", ""),
        "budget": requirements.get("budget", 0),
        "brand": requirements.get("brand", ""),
        "use_case": requirements.get("use_case", ""),
        "preferences": requirements.get("preferences", []),
        "trace": state.get("trace", []) + ["Shopping requirements extracted"]
    }


def generate_response(state: AgentState):
    messages = [
        SystemMessage(content=f"""
{SYSTEM_PROMPT}
Current extracted requirements:
- Intent: {state.get("intent", "")}
- Category: {state.get("category", "")}
- Budget: {state.get("budget", 0)} INR
- Brand: {state.get("brand", "")}
- Use case: {state.get("use_case", "")}
- Preferences: {state.get("preferences", [])}

Available products:
{json.dumps(state.get("products", []), ensure_ascii=False, indent=2)}

You must return a valid JSON object with exactly these fields:

{{
    "reply": "Your response to the user",
    "requires_clarification": true or false
}}

Rules:
- Set requires_clarification to true when essential information is missing.
- For shopping requests, budget and at least one product category are essential.
- If the user provides a category and budget, but more preferences would help, do not require clarification.
- For general questions, normally set it to false.
- Do not include Markdown code fences around JSON.
- For shopping and product_comparison, category and budget are essential.
- If category is missing or budget is 0, ask the user for the missing information.
- Set requires_clarification to true when either essential requirement is missing.
- Never ask again for information already provided in conversation history.
- Recommend products only from the Available products list.
- Never invent product names, prices, ratings, or specifications.
- If the product list is empty, clearly tell the user that no matching products were found.
- Use product information exactly as provided.
- Consider the user's budget and preferences when recommending products.
"""),
        *get_conversation_messages(state),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)

    try:
        result = json.loads(response.content)

        reply = result["reply"]
        requires_clarification = result["requires_clarification"]

        if not isinstance(reply, str) or not isinstance(requires_clarification, bool):
            raise ValueError("Invalid AI response format")

    except (json.JSONDecodeError, KeyError, ValueError):
        reply = response.content
        requires_clarification = False

    return {
        "reply": reply,
        "requires_clarification": requires_clarification,
        "trace": state.get("trace", []) + ["AI response generated"]
    }


def prepare_visual_prompt(state: AgentState):
    
    if state.get("intent") != "room_visualization":
        return {"visual_prompt": ""}
    messages = [
        SystemMessage(content="""
Create a detailed image-generation prompt for a room mockup.

Include:
- Room type
- Furniture and products
- Colors and layout
- Lighting and interior style

Return only the image prompt.
"""),
        HumanMessage(content=state["user_message"])
    ]

    response = llm.invoke(messages)

    return {
        "visual_prompt": response.content.strip()
    }