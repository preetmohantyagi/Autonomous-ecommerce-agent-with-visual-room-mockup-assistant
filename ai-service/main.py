from fastapi import FastAPI, HTTPException
from middleware import verify_internal_key
from schemas import ShoppingRequest, AgentResponse
from agent import run_agent

app = FastAPI(
    title="E-Commerce AI Agent",
    description="AI-powered shopping assistant service",
    version="1.0.0"
)
app.middleware("http")(verify_internal_key),


@app.get("/health")
async def health_check():
    return {
        "success": True,
        "service": "AI Service",
        "status": "healthy"
    }


@app.get("/")
async def root():
    return {"message": "E-Commerce AI Agent is running"}


@app.post("/chat", response_model=AgentResponse)
async def chat(request: ShoppingRequest):
    try:
        result = run_agent(
        request.message,
        request.conversation_history,
        request.requirements,
        request.products
)

        return AgentResponse(
            reply=result["reply"],
            intent=result["intent"],
            requires_clarification=result["requires_clarification"],
            trace=result["trace"],
            category=result["category"],
            budget=result["budget"],
            brand=result["brand"],
            use_case=result["use_case"],
            preferences=result["preferences"],
            visual_prompt=result.get("visual_prompt", ""),        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="AI service failed to process the request"
        )