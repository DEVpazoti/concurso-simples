"""Extrai o texto de um PDF (uma página por bloco). Uso: python -I scripts/pdf_texto.py arquivo.pdf"""
import sys
from pypdf import PdfReader
sys.stdout.reconfigure(encoding="utf-8")
for i, p in enumerate(PdfReader(sys.argv[1]).pages, 1):
    print(f"\n===== PÁGINA {i} =====\n{p.extract_text() or ''}")
