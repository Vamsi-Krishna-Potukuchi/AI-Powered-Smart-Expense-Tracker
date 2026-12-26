from fastapi import FastAPI
from langchain_ollama import ChatOllama

app = FastAPI(title="Smart Expense Tracker AI Service")

# Connect to local Llama 3.2 running via Ollama
llm = ChatOllama(model="llama3.2", temperature=0.2)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "Smart Expense Tracker AI Service",
        "model": "llama3.2"
    }


@app.get("/test-llm")
def test_llm():
    response = llm.invoke("Give one short, practical money-saving tip for a college student in 1 sentence.")
    return {
        "model": "llama3.2",
        "reply": response.content
    }