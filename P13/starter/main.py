"""Entrypoint hands-on P13; memakai layanan AI yang juga dipasang di API P12."""
import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).with_name(".env"))
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from P12.starter.app.ringkas import Ringkasan, SISTEM, TeksIn, router, tanya_llm  # noqa: E402, F401

app = FastAPI(title="API Ringkas KRS P13")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(router)
