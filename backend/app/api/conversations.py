from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.database.connection import AsyncSessionLocal
from app.database.models import Conversation, Message

router = APIRouter(prefix="/api/conversations", tags=["Conversations"])


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


class MessageCreate(BaseModel):
    role: str
    content: str


@router.post("/")
async def create_conversation(db: AsyncSession = Depends(get_db)):
    conversation = Conversation()
    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)

    return {"id": conversation.id, "title": conversation.title}


@router.get("/")
async def get_conversations(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Conversation).order_by(Conversation.created_at.desc())
    )
    conversations = result.scalars().all()

    return [
        {"id": item.id, "title": item.title}
        for item in conversations
    ]


@router.post("/{conversation_id}/messages")
async def add_message(
    conversation_id: int,
    message: MessageCreate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conversation = result.scalar_one_or_none()

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if message.role not in ["user", "assistant"]:
        raise HTTPException(status_code=400, detail="Invalid message role")

    new_message = Message(
        conversation_id=conversation_id,
        role=message.role,
        content=message.content
    )

    db.add(new_message)
    await db.commit()
    await db.refresh(new_message)

    return {
        "id": new_message.id,
        "conversation_id": conversation_id,
        "role": new_message.role,
        "content": new_message.content
    }


@router.get("/{conversation_id}/messages")
async def get_messages(
    conversation_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    if result.scalar_one_or_none() is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )

    messages = result.scalars().all()

    return [
        {
            "id": item.id,
            "role": item.role,
            "content": item.content,
            "created_at": item.created_at.isoformat()
        }
        for item in messages
    ]