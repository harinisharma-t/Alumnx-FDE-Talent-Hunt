# Alumnx AI Assistant — System Architecture

```mermaid
flowchart TB
    U["User"]
    UI["React + Vite + Tailwind<br/>Chat Interface"]
    API["FastAPI Backend<br/>API Layer"]
    ORCH["Assistant Orchestrator<br/>Intent Routing + Context"]

    U --> UI
    UI -->|"REST API / JSON"| API
    API --> ORCH

    ORCH -->|"Knowledge questions"| RAG["RAG Service"]
    KB["Alumnx Knowledge Base<br/>PDF / Documents"] --> INGEST["Document Ingestion<br/>Chunking + Embeddings"]
    INGEST --> VDB[("ChromaDB<br/>Vector Store")]
    RAG --> VDB
    VDB -->|"Relevant context"| RAG

    ORCH -->|"AI response generation"| LLM["LLM Provider Adapter<br/>Gemini / NVIDIA"]
    RAG -->|"Grounded context"| LLM

    ORCH -->|"Resume upload"| PARSE["Resume Parser<br/>PDF / DOCX"]
    PARSE --> SKILLS["Skills + Experience Extraction"]
    SKILLS --> MCP["Alumnx MCP Job Search<br/>Keyword / Resume Search"]
    MCP --> RANK["Custom Job Ranking<br/>Filtering + Matching"]
    RANK --> UI

    ORCH --> DB[("SQLite Database<br/>Conversations + Messages")]
    API --> DB
    ORCH --> USAGE["Token + Cost Tracking"]
    ORCH --> SENT["Sentiment Analysis"]
    UI --> FEEDBACK["User Feedback<br/>Happy / Neutral / Not happy"]
    FEEDBACK --> DB
    USAGE --> DB
    SENT --> DB
    DB --> DASH["Analytics Dashboard<br/>Usage + Feedback + Conversations"]

    UI -->|"Display responses"| U
