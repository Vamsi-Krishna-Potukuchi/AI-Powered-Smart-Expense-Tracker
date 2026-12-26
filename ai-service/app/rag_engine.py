import os
from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document

# Store ChromaDB locally inside ai-service/chroma_data (already gitignored)
CHROMA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "chroma_data")

# Local Ollama embedding model (no API key needed)
embeddings = OllamaEmbeddings(model="nomic-embed-text")

# Initialize persistent ChromaDB collection
vector_store = Chroma(
    collection_name="user_transactions",
    embedding_function=embeddings,
    persist_directory=CHROMA_DIR,
)


def format_transaction_text(tx: dict) -> str:
    """Convert a structured transaction dict into searchable natural language."""
    date_str = str(tx.get("date", ""))[:10]
    tx_type = tx.get("type", "expense")
    amount = tx.get("amount", 0)
    category = tx.get("category", "Other")
    description = tx.get("description", "").strip() or "No description"

    return (
        f"Date: {date_str} | Type: {tx_type} | Category: {category} | "
        f"Amount: ₹{amount} | Description: {description}"
    )


def upsert_transaction(tx: dict) -> None:
    """Insert or update a single transaction in ChromaDB tagged with user_id."""
    tx_id = str(tx["id"])
    user_id = str(tx["user_id"])

    doc = Document(
        page_content=format_transaction_text(tx),
        metadata={
            "user_id": user_id,
            "transaction_id": tx_id,
            "type": str(tx.get("type", "expense")),
            "category": str(tx.get("category", "Other")),
            "amount": float(tx.get("amount", 0)),
            "date": str(tx.get("date", ""))[:10],
        },
    )

    # Passing ids=[tx_id] updates the existing vector if tx_id already exists
    vector_store.add_documents(documents=[doc], ids=[tx_id])


def upsert_transactions_bulk(transactions: list[dict]) -> int:
    """Sync multiple transactions for a user at once."""
    if not transactions:
        return 0

    docs = []
    ids = []
    for tx in transactions:
        tx_id = str(tx["id"])
        docs.append(
            Document(
                page_content=format_transaction_text(tx),
                metadata={
                    "user_id": str(tx["user_id"]),
                    "transaction_id": tx_id,
                    "type": str(tx.get("type", "expense")),
                    "category": str(tx.get("category", "Other")),
                    "amount": float(tx.get("amount", 0)),
                    "date": str(tx.get("date", ""))[:10],
                },
            )
        )
        ids.append(tx_id)

    vector_store.add_documents(documents=docs, ids=ids)
    return len(docs)


def delete_transaction_vector(tx_id: str) -> None:
    """Remove a deleted transaction from ChromaDB."""
    vector_store.delete(ids=[str(tx_id)])


def retrieve_user_transactions(user_id: str, query: str, k: int = 15) -> list[Document]:
    """Search ONLY this specific user's transactions using metadata filtering."""
    return vector_store.similarity_search(
        query=query,
        k=k,
        filter={"user_id": str(user_id)},
    )