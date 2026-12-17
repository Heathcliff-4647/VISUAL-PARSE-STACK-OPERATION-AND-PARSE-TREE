import os
import pymupdf  # PyMuPDF
import docx

def extract_text_from_file(file_path: str, filename: str) -> str:
    ext = os.path.splitext(filename)[1].lower()

    if ext == '.txt':
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read().strip()

    elif ext == '.pdf':
        text_parts = []
        doc = pymupdf.open(file_path)
        for page in doc:
            text_parts.append(page.get_text())
        doc.close()
        return "\n".join(text_parts).strip()

    elif ext in ('.docx', '.doc'):
        doc = docx.Document(file_path)
        text_parts = [p.text for p in doc.paragraphs if p.text]
        return "\n".join(text_parts).strip()

    else:
        raise ValueError(f"Unsupported file format '{ext}'. Expected .txt, .pdf, or .docx")
