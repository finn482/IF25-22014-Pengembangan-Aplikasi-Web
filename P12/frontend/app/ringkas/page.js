"use client";

import { useEffect, useRef, useState } from "react";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const kategori = ["Akademik", "Administrasi", "Kegiatan", "Lainnya"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [mode, setMode] = useState(null);
  const aktif = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${api}/ai/status`, { signal: controller.signal })
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => setMode(data.mode))
      .catch(() => setMode(null));
    return () => { controller.abort(); aktif.current?.abort(); };
  }, []);

  async function ringkas(event) {
    event.preventDefault();
    const controller = new AbortController();
    aktif.current = controller;
    setMemuat(true);
    setHasil(null);
    setPesan("");
    setGalat("");
    const timeout = setTimeout(() => controller.abort("timeout"), 35000);
    try {
      const response = await fetch(`${api}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(response.status === 422
          ? "Teks harus berisi 50 sampai 4.700 karakter setelah spasi tepi dihapus."
          : "AI gagal menghasilkan ringkasan yang valid. Coba lagi atau isi manual.");
      }
      if (!Array.isArray(data.poin) || data.poin.length < 1 || data.poin.length > 3 ||
          data.poin.some((p) => typeof p !== "string" || !p.trim() || p.length > 600) ||
          !kategori.includes(data.kategori)) throw new Error("Format hasil AI tidak valid.");
      if (aktif.current !== controller || controller.signal.aborted) return;
      setHasil(data);
    } catch (error) {
      if (aktif.current !== controller) return;
      if (controller.signal.aborted) {
        if (controller.signal.reason === "timeout") setGalat("Waktu tunggu habis. Silakan coba lagi.");
      } else {
        setGalat(error instanceof TypeError
          ? "Tidak dapat menghubungi API. Periksa server FastAPI dan koneksi, lalu coba lagi."
          : error.message || "Permintaan gagal. Silakan coba lagi.");
      }
    } finally {
      clearTimeout(timeout);
      if (aktif.current === controller) { aktif.current = null; setMemuat(false); }
    }
  }

  function batal() {
    aktif.current?.abort();
    aktif.current = null;
    setMemuat(false);
    setPesan("Permintaan dibatalkan. Proses di penyedia AI mungkin tetap berjalan.");
  }

  return (
    <main>
      <h1>Ringkas deskripsi mata kuliah</h1>
      <p>Bantu membaca deskripsi untuk KRS. Ringkasan bukan pengganti informasi resmi dosen atau program studi.</p>
      <p>{mode === "tiruan" ? "Mode tiruan: contoh tetap dengan jeda 3 detik, bukan keluaran model AI."
        : mode === "layanan" ? "Mode layanan AI: teks dikirim ke layanan yang dikonfigurasi di server."
        : "Mode AI belum dapat dikonfirmasi. Periksa server sebelum mengirim data."}</p>
      <p>Jangan masukkan NIM, nilai, data pribadi, atau informasi rahasia.</p>
      <form onSubmit={ringkas}>
        <label htmlFor="teks">Deskripsi mata kuliah atau pengumuman</label>
        <textarea id="teks" value={teks} onChange={(e) => setTeks(e.target.value)}
          minLength={50} maxLength={4700} rows={7} required disabled={memuat} aria-describedby="batas" />
        <p id="batas">50–4.700 karakter. Saat ini: {teks.length} karakter.</p>
        <button type="submit" disabled={memuat}>Ringkas dengan AI</button>{" "}
        <button type="button" onClick={batal} disabled={!memuat}>Batal</button>
      </form>
      <div role="status" aria-live="polite">
        {memuat ? "Memproses, perkiraan 3 detik pada mode tiruan. Layanan AI dapat membutuhkan hingga 30 detik." : pesan}
      </div>
      {galat && <p role="alert">{galat}</p>}
      {hasil ? <section aria-labelledby="hasil">
        <h2 id="hasil">Dibuat AI, periksa dan edit sebelum digunakan</h2>
        {mode === "tiruan" && <p>Hasil ini adalah contoh mode tiruan, bukan ringkasan masukan.</p>}
        {hasil.poin.map((poin, i) => <div key={i}>
          <label htmlFor={`poin-${i}`}>Poin {i + 1}</label>
          <textarea id={`poin-${i}`} value={poin} rows={3} onChange={(e) => setHasil({
            ...hasil, poin: hasil.poin.map((p, index) => index === i ? e.target.value : p),
          })} />
        </div>)}
        <label htmlFor="kategori">Kategori isi teks (bukan jenis mata kuliah)</label>
        <select id="kategori" value={hasil.kategori} onChange={(e) => setHasil({ ...hasil, kategori: e.target.value })}>
          {kategori.map((k) => <option key={k}>{k}</option>)}
        </select>
        <p>Hasil tidak disimpan otomatis. Jika meragukan, gunakan deskripsi asli dan lakukan pemeriksaan manual.</p>
      </section> : !memuat && !galat && <p>Belum ada ringkasan. Masukkan teks terlebih dahulu.</p>}
    </main>
  );
}
