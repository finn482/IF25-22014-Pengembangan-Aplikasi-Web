from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

matkul = Matkul(
    kode="IF26-00001",
    nama="Contoh Mata Kuliah",
    sks=3,
)

with Session(engine) as db:
    db.add(matkul)
    try:
        db.commit()
        print("Mata kuliah tersimpan")
    except IntegrityError:
        db.rollback()
        print("Kode sudah ada; data sebelumnya tetap tersimpan")
