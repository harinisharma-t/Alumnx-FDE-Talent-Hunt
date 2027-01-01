from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select

from app.database.connection import AsyncSessionLocal
from app.database.models import Conversation, Message
from app.services.assistant import answer_question

router = APIRouter(prefix="/api/chat", tags=["Chat"])


class ChatRequest(BaseModel):
    message: str


@router.post("/{conversation_id}")
async def chat(conversation_id: int, request: ChatRequest):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = result.scalar_one_or_none()

        if conversation is None:
            raise HTTPException(status_code=404, detail="Conversation not found")

        user_message = Message(
            conversation_id=conversation_id,
            role="user",
            content=request.message
        )
        session.add(user_message)
        await session.commit()

        try:
            response = answer_question(request.message)
        except Exception as error:
            raise HTTPException(status_code=500, detail=str(error))

        assistant_message = Message(
            conversation_id=conversation_id,
            role="assistant",
            content=response["answer"]
        )
        session.add(assistant_message)
        await session.commit()

        return {
            "answer": response["answer"],
            "provider": response["provider"],
            "sources": response["sources"]
        }