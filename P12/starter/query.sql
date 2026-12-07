-- Jalankan dengan: psql -d krs_NIM -f query.sql
-- Isi NIM, nama, A, dan B saat diminta.
\prompt 'NIM (9 digit): ' nim
\prompt 'Nama lengkap: ' nama
\prompt 'Nilai A (digit terakhir, 0 menjadi 5): ' a_input
\prompt 'Nilai B (digit kedua dari belakang, 0 menjadi 3): ' b_input

SELECT CASE WHEN :'a_input'::int = 0 THEN 5 ELSE :'a_input'::int END AS a,
       CASE WHEN :'b_input'::int = 0 THEN 3 ELSE :'b_input'::int END AS b \gset

-- Tambahkan mahasiswa sendiri, atau perbarui nama jika NIM sudah ada.
INSERT INTO mahasiswa (nim, nama)
VALUES (:'nim', :'nama')
ON CONFLICT (nim) DO UPDATE SET nama = EXCLUDED.nama
RETURNING id AS mahasiswa_id \gset

-- Ambil 3 + (A mod 3) mata kuliah semester 3.
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT :mahasiswa_id, matkul.id, 3
FROM matkul
ORDER BY matkul.id
LIMIT (3 + (:a % 3))
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;

-- Mata kuliah ber-SKS 3, urut nama.
SELECT kode, nama, sks
FROM matkul
WHERE sks = 3
ORDER BY nama;

-- Tampilkan data sebelum dan sesudah UPDATE bersyarat.
\prompt 'Kode mata kuliah yang akan diubah: ' kode_update
\prompt 'SKS baru (1 sampai 6): ' sks_baru
SELECT kode, nama, sks FROM matkul WHERE kode = :'kode_update';
UPDATE matkul
SET sks = :'sks_baru'::int
WHERE kode = :'kode_update' AND :'sks_baru'::int BETWEEN 1 AND 6;
SELECT kode, nama, sks FROM matkul WHERE kode = :'kode_update';

-- KRS lengkap semester 3.
SELECT mahasiswa.nama AS nama_mahasiswa, matkul.nama AS nama_matkul, matkul.sks
FROM krs
JOIN mahasiswa ON mahasiswa.id = krs.mahasiswa_id
JOIN matkul ON matkul.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY mahasiswa.nama, matkul.nama;

-- Total SKS per mahasiswa yang lebih dari 6 + B.
SELECT mahasiswa.nim, mahasiswa.nama, SUM(matkul.sks) AS total_sks
FROM mahasiswa
JOIN krs ON krs.mahasiswa_id = mahasiswa.id
JOIN matkul ON matkul.id = krs.matkul_id
GROUP BY mahasiswa.id, mahasiswa.nim, mahasiswa.nama
HAVING SUM(matkul.sks) > 6 + :b
ORDER BY mahasiswa.nama;
