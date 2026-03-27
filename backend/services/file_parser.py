import os
import io
import pdfplumber
from docx import Document

def extract_text_from_file(filename: str, file_bytes: bytes) -> str:
    """Extracts raw text from PDF, DOCX, or TXT formats safely."""
    ext = os.path.splitext(filename)[1].lower()
    text = ""
    
    try:
        if ext == ".pdf":
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
                        
        elif ext == ".docx":
            document = Document(io.BytesIO(file_bytes))
            for para in document.paragraphs:
                text += para.text + "\n"
                
        elif ext == ".txt":
            # Attempt standard utf-8 decode
            text = file_bytes.decode("utf-8")
        else:
            raise ValueError(f"Unsupported file format: {ext}")
            
    except Exception as e:
        raise Exception(f"Failed to parse document: {str(e)}")
        
    return text.strip()
