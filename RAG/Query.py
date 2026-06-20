from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate

import time
from pathlib import Path

# ============================================================
# Load Environment Variables
# ============================================================

load_dotenv()

# ============================================================
# Configuration
# ============================================================

PERSIST_DIRECTORY = "db/chroma_db"

# Cosine distance: lower = more similar.
# 0.6 gives a wider net so near-matches on financial tables aren't dropped.
MAX_DISTANCE_THRESHOLD = 0.6

# Fetch more candidates so the LLM has richer context to draw from.
TOP_K = 8

MAX_RETRIES = 3
RETRY_DELAY = 5

# ============================================================
# Initialize Embedding Model (local, free, no API key)
# ============================================================

try:
    print("Loading local embedding model…")
    embedding_model = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"device": "cpu"},   # change to "cuda" if you have a GPU
        encode_kwargs={"normalize_embeddings": True},
    )
    print("Embedding model ready.\n")
except Exception as e:
    print(f"Failed to initialize embeddings: {e}")
    exit()

# ============================================================
# Initialize Chroma DB
# ============================================================

try:
    db = Chroma(
        persist_directory=PERSIST_DIRECTORY,
        embedding_function=embedding_model,
        collection_metadata={"hnsw:space": "cosine"}
    )
except Exception as e:
    print(f"Failed to load Chroma DB: {e}")
    exit()

# ============================================================
# Initialize Gemini LLM
# ============================================================

try:
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        temperature=0
    )
except Exception as e:
    print(f"Failed to initialize LLM: {e}")
    exit()

# ============================================================
# Chat History
# ============================================================

chat_history = []

# ============================================================
# Query Rewriter Prompt
# ============================================================

rewrite_prompt = PromptTemplate(
    input_variables=["history", "question"],
    template="""
Given the chat history and latest user question,
rewrite the question into a standalone question.

Rules:
1. Preserve the original meaning.
2. Use chat history when needed.
3. Do NOT answer the question.
4. Return ONLY the rewritten question.

Chat History:
{history}

Question:
{question}

Standalone Question:
"""
)

# ============================================================
# Answer Generation Prompt
# ============================================================

answer_prompt = PromptTemplate(
    input_variables=["context", "question"],
    template="""
You are a helpful financial analyst AI assistant.

Answer ONLY from the provided context. The context may contain
financial tables, revenue figures, and growth percentages —
use them precisely.

Rules:
1. Do not use external knowledge.
2. Do not make up numbers or figures.
3. If specific figures are present, quote them with their units (₹ crores, %, etc.).
4. If the answer is not available in the context, return exactly:

Could not find a relevant response in the provided documents.

Context:
{context}

Question:
{question}

Answer:
"""
)

# ============================================================
# Retry Wrapper
# ============================================================

def invoke_with_retry(prompt):
    for attempt in range(MAX_RETRIES):
        try:
            return llm.invoke(prompt)
        except Exception as e:
            print(f"\nAttempt {attempt + 1} failed: {e}")
            if attempt < MAX_RETRIES - 1:
                print(f"Retrying in {RETRY_DELAY} seconds...")
                time.sleep(RETRY_DELAY)
            else:
                raise

# ============================================================
# Rewrite User Query Using History
# ============================================================

def rewrite_question(question):
    if not chat_history:
        return question

    history_text = "\n".join(chat_history)
    prompt = rewrite_prompt.format(
        history=history_text,
        question=question
    )

    try:
        response = invoke_with_retry(prompt)
        rewritten = response.content.strip()
        print(f"\nStandalone Query: {rewritten}")
        return rewritten
    except Exception as e:
        print(f"\nQuery rewriting failed: {e}")
        return question

# ============================================================
# Main Chat Loop
# ============================================================

print("\n===== History Aware RAG Chatbot =====")
print("Embeddings : all-MiniLM-L6-v2 (local, free)")
print("LLM        : Gemini 2.5 Flash")
print(f"Retrieval  : top-{TOP_K} chunks, max distance {MAX_DISTANCE_THRESHOLD}")
print("Type 'exit' to quit.\n")

def ask_question(query):

    standalone_query = rewrite_question(query)

    # Retrieve Documents
    results = db.similarity_search_with_score(
        query=standalone_query,
        k=TOP_K
    )

    relevant_docs = []

    for doc, score in results:
        if score <= MAX_DISTANCE_THRESHOLD:
            relevant_docs.append(doc)

    # No relevant docs found
    if not relevant_docs:

        answer = (
            "Could not find a relevant response "
            "in the provided documents."
        )

        chat_history.append(f"User: {query}")
        chat_history.append(f"Assistant: {answer}")

        return {
            "answer": answer,
            "sources": []
        }

    # Build Context
    context = "\n\n".join(
        doc.page_content
        for doc in relevant_docs
    )

    # Generate Answer
    final_prompt = answer_prompt.format(
        context=context,
        question=query
    )

    response = invoke_with_retry(final_prompt)

    answer = response.content

    # Save History
    chat_history.append(f"User: {query}")
    chat_history.append(f"Assistant: {answer}")

    return {
        "answer": answer,
        "sources": [
            {
                "source": doc.metadata.get("source", ""),
                "page": doc.metadata.get(
                    "page",
                    doc.metadata.get("slide", "-")
                ),
                "snippet": doc.page_content[:250],
                "score": 0.0
            }
            for doc in relevant_docs
        ]
    }