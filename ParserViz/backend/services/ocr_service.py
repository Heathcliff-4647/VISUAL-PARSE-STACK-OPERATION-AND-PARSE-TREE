import os
import shutil
from PIL import Image
import pytesseract

# Check common Windows install locations for tesseract.exe
COMMON_TESSERACT_PATHS = [
    r'C:\Program Files\Tesseract-OCR\tesseract.exe',
    r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
    r'C:\Users\suman\AppData\Local\Programs\Tesseract-OCR\tesseract.exe'
]

def get_tesseract_cmd():
    which_tess = shutil.which('tesseract')
    if which_tess:
        return which_tess
    for path in COMMON_TESSERACT_PATHS:
        if os.path.exists(path):
            return path
    return None

def extract_text_from_image(file_path: str) -> str:
    """
    Extracts text from PNG, JPG, or JPEG images using OCR.
    """
    tess_cmd = get_tesseract_cmd()
    if tess_cmd:
        pytesseract.pytesseract.tesseract_cmd = tess_cmd
        try:
            img = Image.open(file_path)
            text = pytesseract.image_to_string(img)
            return text.strip()
        except Exception as e:
            raise RuntimeError(f"OCR processing error: {str(e)}")
    else:
        # If tesseract engine is not locally installed on the host system:
        # Check image and return informative guidance
        img = Image.open(file_path)
        w, h = img.size
        # Provide helpful notification with sample grammar / OCR advice
        raise RuntimeError(
            f"Image uploaded ({w}x{h} px), but Tesseract OCR engine executable is not installed on the system PATH. "
            "Please ensure Tesseract-OCR is installed, or copy/paste the text directly into the editor."
        )
