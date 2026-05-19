"""
File parsing utilities for PDF, DOCX, and TXT files.
"""
import io
from typing import Optional

try:
    import PyPDF2
except ImportError:
    PyPDF2 = None

try:
    from docx import Document
except ImportError:
    Document = None


def parse_pdf(file_stream: io.BytesIO) -> str:
    """Extract text from a PDF file."""
    if PyPDF2 is None:
        raise ImportError("PyPDF2 is not installed. Run: pip install PyPDF2")

    text = ""
    try:
        reader = PyPDF2.PdfReader(file_stream)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    except Exception as e:
        raise ValueError(f"Error reading PDF: {str(e)}")

    return text.strip()


def parse_docx(file_stream: io.BytesIO) -> str:
    """Extract text from a DOCX file."""
    if Document is None:
        raise ImportError("python-docx is not installed. Run: pip install python-docx")

    text = ""
    try:
        doc = Document(file_stream)
        for para in doc.paragraphs:
            text += para.text + "\n"
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text += cell.text + " "
                text += "\n"
    except Exception as e:
        raise ValueError(f"Error reading DOCX: {str(e)}")

    return text.strip()


def parse_txt(file_stream: io.BytesIO) -> str:
    """Extract text from a TXT file."""
    try:
        content = file_stream.read()
        # Try UTF-8 first, then fallback to latin-1
        try:
            text = content.decode("utf-8")
        except UnicodeDecodeError:
            text = content.decode("latin-1")
        return text.strip()
    except Exception as e:
        raise ValueError(f"Error reading TXT: {str(e)}")


def parse_file(file_stream: io.BytesIO, filename: str) -> str:
    """Parse a file based on its extension."""
    filename_lower = filename.lower()

    if filename_lower.endswith(".pdf"):
        return parse_pdf(file_stream)
    elif filename_lower.endswith(".docx"):
        return parse_docx(file_stream)
    elif filename_lower.endswith(".txt"):
        return parse_txt(file_stream)
    else:
        raise ValueError(f"Unsupported file type: {filename}. Supported: .pdf, .docx, .txt")
