
import os
from google import genai

from app.services.rag import retrieve_context


def answer_question(question: str):
    matches = retrieve_context(question)

    if not matches:
        return {
            "answer": "I couldn't find relevant information in the available Alumnx knowledge base.",
            "provider": "knowledge_base",
            "sources": []
        }

    context = "\n\n".join(
        f"Source: {item['source']}, page {item['page']}\n{item['text']}"
        for item in matches
    )

    api_key = os.getenv("GEMINI_API_KEY")

    if api_key:
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=f"""
You are the Alumnx AI Assistant.

Answer the user's question using ONLY the supplied knowledge base context.
Do not invent facts or make unsupported claims.
If the context does not contain the answer, clearly say so.
Be clear, professional and concise.

KNOWLEDGE BASE:
{context}

USER QUESTION:
{question}
"""
        )

        return {
            "answer": response.text or "I couldn't generate an answer.",
            "provider": "gemini",
            "sources": matches
        }

    # Temporary source-grounded fallback until an API key is available.
    return {
        "answer": (
            "I found the following relevant information in the Alumnx "
            "knowledge base:\n\n" +
            "\n\n".join(item["text"] for item in matches[:2]) +
            "\n\nNote: AI-generated responses will be enabled when the API key is configured."
        ),
        "provider": "knowledge_base",
        "sources": matches
    }
