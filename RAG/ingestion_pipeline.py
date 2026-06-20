import os
import pandas as pd
from pathlib import Path
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------------
# Supported extensions
# ---------------------------------------------------------------------------
SUPPORTED_EXTENSIONS = {".txt", ".pdf", ".xlsx", ".xls", ".csv", ".pptx"}


# ---------------------------------------------------------------------------
# Per-format loaders
# ---------------------------------------------------------------------------

def _load_txt(path: Path) -> list[Document]:
    text = path.read_text(encoding="utf-8", errors="replace")
    return [Document(page_content=text, metadata={"source": str(path), "type": "txt"})]


def _load_pdf(path: Path) -> list[Document]:
    """
    Extract text page-by-page, keeping each page as ONE document.
    This prevents financial tables from being split across chunks.
    """
    try:
        import pypdf
    except ImportError:
        raise ImportError("pypdf is required: pip install pypdf")

    docs = []
    reader = pypdf.PdfReader(str(path))
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if text.strip():
            docs.append(Document(
                page_content=text,
                metadata={"source": str(path), "type": "pdf", "page": i + 1}
            ))
    if not docs:
        print(f"  ⚠️  No extractable text in {path.name}. "
              "Scanned PDFs need OCR (pdfplumber + pytesseract).")
    return docs


def _load_xlsx(path: Path) -> list[Document]:
    try:
        engine = "xlrd" if path.suffix == ".xls" else "openpyxl"
        xl = pd.ExcelFile(str(path), engine=engine)
    except ImportError as e:
        raise ImportError(f"Install the required engine: {e}")

    docs = []
    for sheet_name in xl.sheet_names:
        df = xl.parse(sheet_name)
        df.dropna(how="all", inplace=True)
        df.dropna(axis=1, how="all", inplace=True)
        if df.empty:
            continue
        text = f"Sheet: {sheet_name}\n\n" + df.to_markdown(index=False)
        docs.append(Document(
            page_content=text,
            metadata={"source": str(path), "type": "xlsx", "sheet": sheet_name}
        ))
    return docs


def _load_csv(path: Path) -> list[Document]:
    df = pd.read_csv(str(path))
    df.dropna(how="all", inplace=True)
    text = f"File: {path.name}\n\n" + df.to_markdown(index=False)
    return [Document(page_content=text, metadata={"source": str(path), "type": "csv"})]


def _load_pptx(path: Path) -> list[Document]:
    try:
        from pptx import Presentation
    except ImportError:
        raise ImportError("python-pptx is required: pip install python-pptx")

    prs = Presentation(str(path))
    docs = []
    for i, slide in enumerate(prs.slides):
        parts = []
        if slide.shapes.title and slide.shapes.title.text.strip():
            parts.append(f"# {slide.shapes.title.text.strip()}")
        for shape in slide.shapes:
            if not shape.has_text_frame or shape == slide.shapes.title:
                continue
            for para in shape.text_frame.paragraphs:
                line = para.text.strip()
                if line:
                    parts.append(line)
        if slide.has_notes_slide:
            notes = slide.notes_slide.notes_text_frame.text.strip()
            if notes:
                parts.append(f"\n[Speaker notes]: {notes}")
        if parts:
            docs.append(Document(
                page_content="\n".join(parts),
                metadata={"source": str(path), "type": "pptx", "slide": i + 1}
            ))
    return docs


LOADERS = {
    ".txt":  _load_txt,
    ".pdf":  _load_pdf,
    ".xlsx": _load_xlsx,
    ".xls":  _load_xlsx,
    ".csv":  _load_csv,
    ".pptx": _load_pptx,
}


# ---------------------------------------------------------------------------
# Embedding model — fully local, free, no API key, no rate limits
# ---------------------------------------------------------------------------

def get_embedding_model() -> HuggingFaceEmbeddings:
    print("Loading local embedding model (all-MiniLM-L6-v2)…")
    return HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"device": "cpu"},   # change to "cuda" if you have a GPU
        encode_kwargs={"normalize_embeddings": True},
    )


# ---------------------------------------------------------------------------
# Pipeline steps
# ---------------------------------------------------------------------------

def load_documents(docs_path: str = "docs") -> list[Document]:
    root = Path(docs_path)
    if not root.exists():
        raise FileNotFoundError(
            f"Directory '{docs_path}' not found. "
            "Create it and add your documents."
        )

    all_docs: list[Document] = []
    skipped: list[str] = []

    for file_path in sorted(root.rglob("*")):
        if not file_path.is_file():
            continue
        ext = file_path.suffix.lower()
        if ext not in LOADERS:
            skipped.append(file_path.name)
            continue

        print(f"  Loading {file_path.relative_to(root)} ({ext})")
        try:
            docs = LOADERS[ext](file_path)
            all_docs.extend(docs)
            print(f"    → {len(docs)} document(s) extracted")
        except Exception as e:
            print(f"    ⚠️  Failed to load {file_path.name}: {e}")

    if skipped:
        print(f"\n  Skipped (unsupported): {', '.join(skipped)}")

    if not all_docs:
        raise FileNotFoundError(
            f"No supported files found in '{docs_path}'. "
            f"Supported: {', '.join(sorted(SUPPORTED_EXTENSIONS))}"
        )

    print(f"\nTotal documents loaded: {len(all_docs)}")
    return all_docs


def split_documents(
    documents: list[Document],
    chunk_size: int = 3000,    # larger to keep tables & financial data intact
    chunk_overlap: int = 500,  # more overlap so context isn't lost at boundaries
) -> list[Document]:
    print("\nSplitting documents into chunks…")
    print(f"  chunk_size={chunk_size}, chunk_overlap={chunk_overlap}")
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )
    chunks = splitter.split_documents(documents)
    print(f"Total chunks created: {len(chunks)}")
    return chunks


def create_vector_store(
    chunks: list[Document],
    persist_directory: str = "db/chroma_db",
) -> Chroma:
    print(f"\nEmbedding {len(chunks)} chunks locally (no rate limits)…")
    embedding_model = get_embedding_model()
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embedding_model,
        persist_directory=persist_directory,
        collection_metadata={"hnsw:space": "cosine"},
    )
    print(f"Vector store saved to '{persist_directory}'")
    print(f"Total chunks stored: {vectorstore._collection.count()}")
    return vectorstore


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main():
    print("=== RAG Document Ingestion Pipeline ===")
    print(f"Supported file types: {', '.join(sorted(SUPPORTED_EXTENSIONS))}")
    print("Embedding:            sentence-transformers/all-MiniLM-L6-v2 (local, free)\n")

    docs_path   = "docs"
    persist_dir = "db/chroma_db"

    if os.path.exists(persist_dir):
        print("✅ Vector store already exists. Skipping ingestion.")
        print("   Delete the 'db/' folder and re-run to rebuild with new settings.\n")
        embedding_model = get_embedding_model()
        vectorstore = Chroma(
            persist_directory=persist_dir,
            embedding_function=embedding_model,
            collection_metadata={"hnsw:space": "cosine"},
        )
        print(f"   Loaded store with {vectorstore._collection.count()} chunk(s).")
        return vectorstore

    print("No existing store — building from scratch.\n")
    documents   = load_documents(docs_path)
    chunks      = split_documents(documents)
    vectorstore = create_vector_store(chunks, persist_dir)

    print("\n✅ Ingestion complete! Documents are ready for RAG queries.")
    return vectorstore


if __name__ == "__main__":
    main()