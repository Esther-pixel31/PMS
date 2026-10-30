import os
import uuid

DOCS_DIR = os.path.join(os.path.dirname(__file__), "..", "lease_documents")
os.makedirs(DOCS_DIR, exist_ok=True)


def save_document(file_bytes: bytes) -> str:
    # Only PDFs are accepted, so the stored name never takes an extension from the uploader.
    filename = f"{uuid.uuid4()}.pdf"
    path = os.path.join(DOCS_DIR, filename)
    with open(path, "wb") as f:
        f.write(file_bytes)
    return path


def delete_document(file_path: str):
    if os.path.exists(file_path):
        os.remove(file_path)