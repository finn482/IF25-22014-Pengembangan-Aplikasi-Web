# Hands-on Pertemuan 12: Basis Data PostgreSQL

Membuat basis data KRS di PostgreSQL, menulis query SQL dengan JOIN dan GROUP BY, lalu mengganti list Python di API P11 dengan SQLAlchemy dan migrasi Alembic.

| Tingkat | Waktu | Yang dilatih | Sub-CPMK |
|---|---|---|---|
| Tingkat 1, Dasar | 10 menit | SELECT, WHERE, ORDER BY, INSERT, UPDATE di psql | 12.1 |
| Tingkat 2, Menengah | 15 menit | JOIN tiga tabel, GROUP BY, HAVING | 12.1 |
| Tingkat 3, Tantangan | 10 menit | FastAPI dengan SQLAlchemy menggantikan list Python | 12.2 |
| Pengayaan | sisa | migrasi dengan Alembic | 12.2 |

Soal ada di `Lembar Hands-on P12.pdf`. Setelah setiap tingkat, tukar laptop dengan teman sebelah untuk saling memeriksa sebelum lanjut. Berkas awal ada di `starter/`; salin foldernya, lalu kerjakan bagian bertanda `TODO`. Angka $A$ adalah digit terakhir NIM (kalau 0, pakai 5) dan $B$ digit kedua dari belakang (kalau 0, pakai 3).

## Persiapan

Buat basis data `krs_NIM` dan pengguna sendiri. Jalankan `psql -d krs_NIM -f schema.sql` lalu `-f seed.sql` dari folder `starter/`. Jalankan `psql -d krs_NIM -f query.sql` untuk query interaktif. Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL`; jangan commit `.env`. Pasang pustaka dengan `pip install -r requirements.txt`.

Jalankan API dari folder `starter/` dengan `fastapi dev app/main.py`. Alembic memakai `alembic upgrade head`. Migrasi pertama membuat tabel `matkul`, migrasi kedua menambahkan `deskripsi`. Jika tabel sudah dibuat oleh `schema.sql`, tandai migrasi pertama dengan `alembic stamp 0001_create_matkul`, lalu jalankan `alembic upgrade head`.

`coba.py` menampilkan mata kuliah 3 SKS terurut nama. Untuk menjalankan, gunakan `python coba.py` dari folder `starter/`.

Solusi rujukan (`solusi/`) dan kunci (`kunci/`) dipegang pengajar dan tidak ikut di repo.
