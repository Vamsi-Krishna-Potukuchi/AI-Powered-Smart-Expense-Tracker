from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from app.rag_engine import (
    upsert_transaction,
    upsert_transactions_bulk,
    delete_transaction_vector,
    retrieve_user_transactions,
)
from app.llm_chain import answer_financial_question, generate_spending_insights

app = FastAPI(title="Smart Expense Tracker AI Service")


class TransactionItem(BaseModel):
    id: str
    user_id: str
    type: str
    amount: float
    category: str
    description: Optional[str] = ""
    date: str


class BulkSyncRequest(BaseModel):
    transactions: List[TransactionItem]


class SearchRequest(BaseModel):
    user_id: str
    query: str
    k: int = 10


class AskRequest(BaseModel):
    user_id: str
    question: str
    summary: Optional[Dict[str, Any]] = None


class InsightsRequest(BaseModel):
    user_id: str
    summary: Optional[Dict[str, Any]] = None


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Smart Expense Tracker AI Service", "model": "llama3.2"}


@app.post("/sync-transaction")
def sync_transaction(tx: TransactionItem):
    upsert_transaction(tx.model_dump())
    return {"status": "synced", "id": tx.id}


@app.post("/sync-bulk")
def sync_bulk(payload: BulkSyncRequest):
    count = upsert_transactions_bulk([t.model_dump() for t in payload.transactions])
    return {"status": "synced", "count": count}


@app.delete("/delete-transaction/{tx_id}")
def delete_transaction(tx_id: str):
    delete_transaction_vector(tx_id)
    return {"status": "deleted", "id": tx_id}


@app.post("/search-test")
def search_test(payload: SearchRequest):
    docs = retrieve_user_transactions(payload.user_id, payload.query, k=payload.k)
    return {
        "user_id": payload.user_id,
        "matches_found": len(docs),
        "results": [doc.page_content for doc in docs],
    }


@app.post("/ask")
def ask_assistant(payload: AskRequest):
    return answer_financial_question(
        user_id=payload.user_id,
        question=payload.question,
        summary=payload.summary,
    )


@app.post("/insights")
def get_insights(payload: InsightsRequest):
    return generate_spending_insights(
        user_id=payload.user_id,
        summary=payload.summary,
    )