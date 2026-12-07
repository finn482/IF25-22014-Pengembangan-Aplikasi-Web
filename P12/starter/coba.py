from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    for matkul in db.scalars(
        select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    ):
        print(f"{matkul.kode} | {matkul.nama} | {matkul.sks} SKS")
