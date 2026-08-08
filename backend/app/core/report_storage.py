import os
import uuid

REPORTS_DIR = os.path.join(os.path.dirname(__file__), "..", "generated_reports")
os.makedirs(REPORTS_DIR, exist_ok=True)


def save_report_pdf(pdf_bytes: bytes) -> str:
    """Saves a generated PDF to disk and returns its file path."""
    filename = f"{uuid.uuid4()}.pdf"
    path = os.path.join(REPORTS_DIR, filename)
    with open(path, "wb") as f:
        f.write(pdf_bytes)
    return path


def delete_report_pdf(file_path: str):
    if os.path.exists(file_path):
        os.remove(file_path)