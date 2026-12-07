from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul).order_by(Matkul.nama)).all()


@app.post(
    "/matkul",
    response_model=MatkulOut,
    status_code=status.HTTP_201_CREATED,
)
def tambah_matkul(matkul: MatkulIn, db: Session = Depends(get_db)):
    db_matkul = Matkul(**matkul.model_dump())
    db.add(db_matkul)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kode mata kuliah sudah ada",
        ) from exc
    db.refresh(db_matkul)
    return db_matkul


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn, db: Session = Depends(get_db)):
    db_matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if db_matkul is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    for field, value in matkul.model_dump().items():
        setattr(db_matkul, field, value)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Kode mata kuliah sudah digunakan",
        ) from exc
    db.refresh(db_matkul)
    return db_matkul


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    db_matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if db_matkul is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    db.delete(db_matkul)
    db.commit()
