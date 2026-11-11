
from langchain_groq import ChatGroq

from settings import settings


llm = ChatGroq(
    model=settings.GROQ_MODEL,
    api_key=settings.GROQ_API_KEY.get_secret_value(),
    temperature=0.2
)
