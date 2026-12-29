# System Architecture

## Application Overview

The application provides three primary capabilities:

- Knowledge-based conversational assistance.
- Resume analysis and job recommendations.
- Conversation and usage analytics.

## Architecture

The React frontend communicates with a FastAPI backend.

The backend orchestrates the following modules:

1. Knowledge Assistant: Retrieves relevant information from the Alumnx Knowledge Base and generates grounded responses.
2. Resume and Job Matching: Extracts resume information, retrieves jobs through Alumnx MCP, and ranks relevant opportunities.
3. Analytics Engine: Records question categories, sentiment, user feedback, token usage, and estimated costs.

SQLite stores application and conversation data. ChromaDB stores knowledge embeddings.

## Technology Stack

- React and Vite
- Tailwind CSS
- Python and FastAPI
- Gemini API
- ChromaDB and embeddings
- PyMuPDF and python-docx
- Alumnx MCP
- SQLite
- Recharts
- Vercel and Render