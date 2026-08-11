import os
import uuid

DOCS_DIR = os.path.join(os.path.dirname(__file__), "..", "lease_documents")
os.makedirs(DOCS_DIR, exist_ok=True)


def save_document(file_bytes: bytes, original_filename: str) -> str:
    ext = os.path.splitext(original_filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    path = os.path.join(DOCS_DIR, filename)
    with open(path, "wb") as f:
        f.write(file_bytes)
    return path


def delete_document(file_path: str):
    if os.path.exists(file_path):
        os.remove(file_path)