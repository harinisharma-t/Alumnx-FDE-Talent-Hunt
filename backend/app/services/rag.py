from pathlib import Path

import chromadb
import pymupdf
from sklearn.feature_extraction.text import TfidfVectorizer

# Project root directory
ROOT = Path(__file__).resolve().parents[3]

KB_DIR = ROOT / "knowledge_base"
CHROMA_DIR = ROOT / "backend" / "chroma_db"

client = chromadb.PersistentClient(path=str(CHROMA_DIR))
collection = client.get_or_create_collection("alumnx_knowledge")

vectorizer = TfidfVectorizer(stop_words="english")
_initialized = False


def extract_chunks():
    chunks = []

    for pdf in KB_DIR.glob("*.pdf"):
        document = pymupdf.open(pdf)

        for page_number, page in enumerate(document, start=1):
            text = page.get_text("text").strip()

            if not text:
                continue

            words = text.split()

            for start in range(0, len(words), 180):
                chunk = " ".join(words[start:start + 180])

                if chunk:
                    chunks.append({
                        "text": chunk,
                        "source": pdf.name,
                        "page": page_number
                    })

        document.close()

    return chunks


def initialize_knowledge_base():
    global _initialized

    chunks = extract_chunks()

    if not chunks:
        raise RuntimeError(
            "No readable PDF documents found in the knowledge_base folder."
        )

    texts = [item["text"] for item in chunks]

    embeddings = vectorizer.fit_transform(texts).toarray().tolist()

    existing = collection.get()

    if existing["ids"]:
        collection.delete(ids=existing["ids"])

    collection.add(
        ids=[f"chunk-{i}" for i in range(len(chunks))],
        documents=texts,
        embeddings=embeddings,
        metadatas=[
            {
                "source": item["source"],
                "page": item["page"]
            }
            for item in chunks
        ]
    )

    _initialized = True

    return len(chunks)


def retrieve_context(question: str, limit: int = 4):
    if not _initialized:
        initialize_knowledge_base()

    query_vector = vectorizer.transform([question]).toarray().tolist()

    results = collection.query(
        query_embeddings=query_vector,
        n_results=min(limit, collection.count())
    )

    documents = results.get("documents", [[]])[0]
    metadata = results.get("metadatas", [[]])[0]

    return [
        {
            "text": document,
            "source": details["source"],
            "page": details["page"]
        }
        for document, details in zip(documents, metadata)
    ]