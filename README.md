# Equity RAG — Full Stack Application

A production-ready RAG (Retrieval-Augmented Generation) application for querying financial/equity research documents.

## Architecture

```
React + Tailwind (5173)  →  Spring Boot + JWT (8080)  →  Python RAG / FastAPI (8000)
                                      ↓
                               H2 (dev) / PostgreSQL (prod)
                                      ↓
                               Chroma vector store
```

## Prerequisites

- **Java 21** + Maven
- **Node.js 20+**
- **Python 3.11+**
- **Google Gemini API key** (for answer generation)

## Quick Start

### 1. Python RAG Service

```bash
cd RAG
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env       # Add your GOOGLE_API_KEY
python ingestion_pipeline.py # Index sample docs
uvicorn rag_api:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Spring Boot Backend

```bash
cd equity-rag/backend
mvn spring-boot:run
```

Default dev admin: `admin` / `admin12345`

### 3. React Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Sign in, get JWT |
| GET | `/api/auth/me` | JWT | Current user profile |
| POST | `/api/chat` | JWT | Ask RAG question |
| GET | `/api/chat/history` | JWT | Recent chat history |
| GET | `/api/rag/status` | Public | Vector store status |
| POST | `/api/admin/ingest` | ADMIN | Re-run document ingestion |

## Adding Documents

1. Place files in `RAG/docs/` (`.txt`, `.pdf`, `.xlsx`, `.csv`, `.pptx`)
2. Run ingestion via CLI or admin UI (login as admin → "Re-ingest docs")

## Production

Set `SPRING_PROFILES_ACTIVE=prod` and configure PostgreSQL:

```properties
DATABASE_URL=jdbc:postgresql://host:5432/equityrag
DATABASE_USERNAME=...
DATABASE_PASSWORD=...
JWT_SECRET=<strong-random-secret>
```

Run all three services behind a reverse proxy with HTTPS.

## Security

- JWT stateless authentication
- BCrypt password hashing
- Role-based access: `USER` (chat), `ADMIN` (ingestion)
- Global exception handler with structured JSON errors
- Secrets via environment variables (never commit `.env`)
