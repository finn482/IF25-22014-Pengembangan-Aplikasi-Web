# P12: PostgreSQL dan FastAPI

## Menjalankan backend

Di `starter`, buat `.env` dari `.env.example` dan atur `DATABASE_URL` ke database PostgreSQL lokal. Jangan commit `.env` atau `.env.txt`.

```sh
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Ada dua cara menyiapkan skema:

1. Untuk database tugas KRS yang sudah memakai `schema.sql` dan `seed.sql`, jalankan keduanya satu kali, lalu tandai dua migrasi matkul yang sudah tercakup dan jalankan migrasi studi kasus:

   ```sh
   psql -d krs_124140127 -f schema.sql
   psql -d krs_124140127 -f seed.sql
   alembic stamp 0002_add_deskripsi
   alembic upgrade head
   ```

2. Untuk database kosong yang hanya dipakai API, jalankan `alembic upgrade head`. Ini membuat tabel API `matkul`, `kategori`, dan `item`; tabel KRS latihan (`mahasiswa` dan `krs`) hanya dibuat oleh `schema.sql`.

Jika tabel KRS sudah pernah dibuat, jangan jalankan ulang `schema.sql` atau `seed.sql`. Pada database yang sudah di-stamp sampai 0002, cukup jalankan `alembic upgrade head`.

Jalankan API dari folder `starter`:

```sh
uvicorn app.main:app --reload
```

Buka `http://localhost:8000/docs` untuk mencoba endpoint. `GET` dan `POST /matkul` mengerjakan latihan SQLAlchemy, sedangkan `/kategori` dan `/items` dipakai studi kasus CRUD pada bagian 4. Migrasi menambahkan kategori `Wajib` dan `Pilihan`, lalu menyalin data di `matkul` ke katalog `item` dengan kategori `Wajib`.

## Menjalankan frontend

Di folder `frontend`:

```sh
npm install
npm run dev
```

Halaman mengambil kategori dan item lewat API, lalu mengirim tambah, ubah, dan hapus ke backend. Pastikan FastAPI aktif lebih dulu. Untuk alamat selain default, atur `NEXT_PUBLIC_API_URL` sebelum menjalankan Next.js.

## Skema studi kasus

- `kategori`: `id` sebagai primary key, `nama` wajib dan unik, `deskripsi` opsional.
- `item`: `id` primary key, `kode` unik, `nama` wajib, `sks` 1 sampai 6, `deskripsi` opsional, dan `kategori_id` wajib sebagai foreign key. `ON DELETE RESTRICT` mencegah kategori dihapus ketika masih dipakai.

```mermaid
erDiagram
    KATEGORI ||--o{ ITEM : mengelompokkan
    KATEGORI {
        int id PK
        string nama UK
        text deskripsi
    }
    ITEM {
        int id PK
        string kode UK
        text nama
        int sks
        text deskripsi
        int kategori_id FK
    }
```

## Query dan jawaban

Semua query latihan Bagian 1 ada di `starter/query.sql`. Berkas tersebut memakai perintah khusus `psql` (`\set`, `\prompt`, `\gset`), sehingga jalankan dengan `psql -d krs_124140127 -f query.sql`, bukan ditempel sekaligus ke Query Tool pgAdmin. Sesuaikan NIM/nama di awal bila menyalin untuk mahasiswa lain.
