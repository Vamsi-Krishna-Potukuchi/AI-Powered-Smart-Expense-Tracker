from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.rag_engine import retrieve_user_transactions

llm = ChatOllama(model="llama3.2", temperature=0.2)
parser = StrOutputParser()


def _format_summary(summary: dict | None) -> str:
    if not summary:
        return "No summary statistics provided."

    lines = [
        f"Total Income: ₹{summary.get('totalIncome', 0)}",
        f"Total Expenses: ₹{summary.get('totalExpense', 0)}",
        f"Net Balance: ₹{summary.get('balance', 0)}",
        f"Savings Rate: {summary.get('savingsRate', 0)}%",
    ]

    categories = summary.get("categoryBreakdown", [])
    if categories:
        cat_str = ", ".join(
            f"{c.get('category')}: ₹{c.get('total')}" for c in categories
        )
        lines.append(f"Expense Breakdown by Category: {cat_str}")

    return "\n".join(lines)


QA_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are a helpful, concise personal financial assistant for an expense tracker app in India (currency: ₹ / INR). "
            "Answer the user's question strictly using the provided Financial Summary and Retrieved Transactions. "
            "Never invent transactions or numbers that are not in the context. "
            "If the context does not contain enough data to answer, say so honestly. Keep answers clear and practical.",
        ),
        (
            "human",
            "=== FINANCIAL SUMMARY ===\n{summary_context}\n\n"
            "=== RETRIEVED RELEVANT TRANSACTIONS ===\n{transactions_context}\n\n"
            "=== USER QUESTION ===\n{question}",
        ),
    ]
)

INSIGHTS_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are a sharp personal finance coach in India (currency: ₹ / INR). "
            "Based ONLY on the user's financial summary and transactions, provide:\n"
            "1. A 1-sentence financial health snapshot.\n"
            "2. Top 2–3 concrete spending observations using exact ₹ figures from the data.\n"
            "3. 2 actionable, realistic budget suggestions.\n"
            "Keep the entire response concise (under 150 words) and easy to scan with bullet points.",
        ),
        (
            "human",
            "=== FINANCIAL SUMMARY ===\n{summary_context}\n\n"
            "=== SAMPLE TRANSACTIONS ===\n{transactions_context}\n\n"
            "Generate personalized spending insights and budget tips.",
        ),
    ]
)

qa_chain = QA_PROMPT | llm | parser
insights_chain = INSIGHTS_PROMPT | llm | parser


def answer_financial_question(user_id: str, question: str, summary: dict | None = None) -> dict:
    docs = retrieve_user_transactions(user_id=user_id, query=question, k=15)
    transactions_context = (
        "\n".join(f"- {doc.page_content}" for doc in docs)
        if docs
        else "No matching transactions found for this user."
    )
    summary_context = _format_summary(summary)

    answer = qa_chain.invoke(
        {
            "summary_context": summary_context,
            "transactions_context": transactions_context,
            "question": question,
        }
    )

    return {
        "answer": answer,
        "retrieved_count": len(docs),
    }


def generate_spending_insights(user_id: str, summary: dict | None = None) -> dict:
    docs = retrieve_user_transactions(
        user_id=user_id,
        query="largest expenses spending food rent shopping travel bills",
        k=20,
    )
    transactions_context = (
        "\n".join(f"- {doc.page_content}" for doc in docs)
        if docs
        else "No transactions recorded yet."
    )
    summary_context = _format_summary(summary)

    insights = insights_chain.invoke(
        {
            "summary_context": summary_context,
            "transactions_context": transactions_context,
        }
    )

    return {
        "insights": insights,
        "transactions_analyzed": len(docs),
    }