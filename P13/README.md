# Hands-on Pertemuan 13: AI pada Aplikasi Web

Menambahkan fitur ringkas pengumuman: endpoint FastAPI yang memanggil model bahasa dengan kunci aman, keluaran JSON yang divalidasi Pydantic, lalu antarmuka Next.js dengan keadaan memuat, tombol batal, label AI, dan hasil yang bisa diedit.

| Tingkat | Waktu | Yang dilatih | Sub-CPMK |
|---|---|---|---|
| Tingkat 1, Dasar | 10 menit | endpoint dengan model masukan dan keluaran dalam mode tiruan | 13.2 |
| Tingkat 2, Menengah | 15 menit | memanggil model sungguhan, prompt sistem, validasi JSON, dan 502 | 13.1, 13.2 |
| Tingkat 3, Tantangan | 10 menit | antarmuka Next.js: memuat, batal, label AI, edit, galat | 13.2 |
| Pengayaan | sisa | batas permintaan dan umpan balik pengguna | 13.1 |

Soal ada di `Lembar Hands-on P13.pdf`. Setelah setiap tingkat, tukar laptop dengan teman sebelah untuk saling memeriksa sebelum lanjut. Berkas awal ada di `starter/`; salin foldernya, lalu kerjakan bagian bertanda `TODO`. Angka $A$ adalah digit terakhir NIM (kalau 0, pakai 5) dan $B$ digit kedua dari belakang (kalau 0, pakai 3).

## Menjalankan hasil pengerjaan

Identitas: Alfino Putra Ruslim, 124140127, RA. Tema: KRS dan katalog mata kuliah.

Dari root repository, siapkan backend (Python 3.10+):

```sh
python -m venv P13/starter/.venv
P13/starter/.venv/Scripts/python -m pip install -r P13/starter/requirements.txt
```

Salin `P13/starter/.env.example` menjadi `P13/starter/.env`. Lalu dari folder `P13/starter`, jalankan `.venv/Scripts/python -m uvicorn main:app --reload`. Buka `http://localhost:8000/docs`.

Dari `P13/starter/web`, jalankan `npm ci`, lalu `npm run dev`. Buka `http://localhost:3000/ringkas`. Alternatifnya, pakai frontend P12 yang juga memiliki halaman `/ringkas`. Jangan menjalankan kedua frontend di port 3000 bersamaan.

Modul backend bersama ada di `P12/starter/app/ringkas.py`, sehingga folder P12 harus tetap ada saat menjalankan starter P13. API P12 juga memasang router yang sama; tambahkan konfigurasi LLM ke `.env` P12 bila menjalankan API P12.

### Memakai model sungguhan

Mode bawaan adalah **tiruan**, dengan contoh tetap dan jeda 3 detik untuk menguji Batal. Itu bukan ringkasan masukan. Untuk penyedia yang kompatibel dengan Chat Completions, ubah konfigurasi lokal:

```dotenv
LLM_MODE=layanan
LLM_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama3.2
LLM_API_KEY=
```

Contoh alamat di atas memakai Ollama lokal. Pastikan model sudah tersedia. Bila memakai penyedia lain, isi alamat, model, dan key sesuai penyedia. Restart backend setelah mengganti `.env`. Jangan memakai awalan `NEXT_PUBLIC_` untuk key. Penggunaan penyedia eksternal dapat mengirim teks keluar perangkat dan dikenai biaya.

### Validasi dan laporan

- `P12/starter/.venv/Scripts/python -m unittest discover -s P13/tests -p test_api.py -v`
- `python P13/tests/browser_check.py` (memerlukan Playwright Chromium, build frontend P12, serta port 8000/3000 kosong).
- Jawaban per soal: `JAWABAN.md`.
- Bukti aktual: `bukti/`. Uji model memakai tiruan dan MockTransport, bukan model sungguhan.
- Laporan: `124140127_TUGAS4_PEMWEB.pdf`.

## Panduan hands-on asli

Salin `.env.example` menjadi `.env`. Tanpa model, isi `LLM_MODE=tiruan` agar endpoint membalas contoh tetap. Dengan Ollama: pasang Ollama, jalankan `ollama pull llama3.2`, isi `LLM_BASE_URL=http://localhost:11434/v1`. Dengan penyedia berbayar: isi alamat, model, dan kunci dari dokumentasinya.

Solusi rujukan (`solusi/`) dan kunci (`kunci/`) dipegang pengajar dan tidak ikut di repo.
