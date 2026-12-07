from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

A = 4

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    pass


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = 5 + A):
    hasil = DATA if sks is None else [matkul for matkul in DATA if matkul["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    for matkul in DATA:
        if matkul["kode"] == kode:
            return matkul
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}!"}


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(matkul: MatkulIn):
    if any(item["kode"] == matkul.kode for item in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    DATA.append(matkul.model_dump())
    return matkul


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn):
    for index, item in enumerate(DATA):
        if item["kode"] == kode:
            if matkul.kode != kode and any(
                existing["kode"] == matkul.kode for existing in DATA
            ):
                raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
            DATA[index] = matkul.model_dump()
            return DATA[index]
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str):
    for index, matkul in enumerate(DATA):
        if matkul["kode"] == kode:
            DATA.pop(index)
            return Response(status_code=status.HTTP_204_NO_CONTENT)
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
