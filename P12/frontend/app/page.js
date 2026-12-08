"use client";

import { useCallback, useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const formAwal = { kode: "", nama: "", sks: 3, deskripsi: "", kategori_id: "" };

export default function Beranda() {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [form, setForm] = useState(formAwal);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");

  const muatData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [itemResponse, kategoriResponse] = await Promise.all([
        fetch(`${apiUrl}/items`),
        fetch(`${apiUrl}/kategori`),
      ]);
      if (!itemResponse.ok || !kategoriResponse.ok) throw new Error("Gagal mengambil data dari API.");
      setItems(await itemResponse.json());
      setKategori(await kategoriResponse.json());
    } catch (err) {
      setError(err.message || "API tidak dapat dihubungi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { muatData(); }, [muatData]);

  function ubahForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function simpan(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPesan("");
    const payload = { ...form, sks: Number(form.sks), kategori_id: Number(form.kategori_id) };
    try {
      const response = await fetch(`${apiUrl}/items${editId ? `/${editId}` : ""}`, {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = response.status === 204 ? null : await response.json();
      if (!response.ok) {
        const detail = result?.detail;
        throw new Error(typeof detail === "string" ? detail : "Data tidak valid atau kode sudah dipakai.");
      }
      setPesan(editId ? "Data mata kuliah berhasil diubah." : "Mata kuliah berhasil ditambahkan.");
      setForm(formAwal);
      setEditId(null);
      await muatData();
    } catch (err) {
      setError(err.message || "Perubahan gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  function mulaiEdit(item) {
    setEditId(item.id);
    setForm({
      kode: item.kode,
      nama: item.nama,
      sks: item.sks,
      deskripsi: item.deskripsi || "",
      kategori_id: String(item.kategori_id),
    });
    setPesan("");
    setError("");
  }

  async function hapus(item) {
    if (!window.confirm(`Hapus ${item.nama}?`)) return;
    setBusy(true);
    setError("");
    setPesan("");
    try {
      const response = await fetch(`${apiUrl}/items/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Item gagal dihapus.");
      setPesan("Mata kuliah berhasil dihapus.");
      if (editId === item.id) { setEditId(null); setForm(formAwal); }
      await muatData();
    } catch (err) {
      setError(err.message || "Perubahan gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  function batalEdit() {
    setEditId(null);
    setForm(formAwal);
    setPesan("");
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      <p><a href="/ringkas">Ringkas deskripsi mata kuliah dengan AI</a></p>
      <form onSubmit={simpan}>
        <h2>{editId ? "Ubah mata kuliah" : "Tambah mata kuliah"}</h2>
        <label htmlFor="kode">Kode</label>
        <input id="kode" name="kode" value={form.kode} onChange={ubahForm} pattern="IF[0-9]{2}-[0-9]{5}" required />
        <label htmlFor="nama">Nama</label>
        <input id="nama" name="nama" value={form.nama} onChange={ubahForm} minLength={3} required />
        <label htmlFor="sks">SKS</label>
        <input id="sks" name="sks" type="number" min="1" max="6" value={form.sks} onChange={ubahForm} required />
        <label htmlFor="kategori_id">Kategori</label>
        <select id="kategori_id" name="kategori_id" value={form.kategori_id} onChange={ubahForm} required>
          <option value="">Pilih kategori</option>
          {kategori.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
        </select>
        <label htmlFor="deskripsi">Deskripsi</label>
        <textarea id="deskripsi" name="deskripsi" value={form.deskripsi} onChange={ubahForm} />
        <button type="submit" disabled={busy || kategori.length === 0}>{editId ? "Simpan perubahan" : "Tambah mata kuliah"}</button>{" "}
        {editId && <button type="button" onClick={batalEdit} disabled={busy}>Batal</button>}
      </form>
      {error && <p role="alert">{error}</p>}
      {pesan && <p role="status">{pesan}</p>}
      <section aria-live="polite">
        {loading ? <p>Memuat mata kuliah...</p> : error && items.length === 0 ? null : items.length === 0 ? <p>Belum ada mata kuliah.</p> : items.map((item) => (
          <KartuMatkul key={item.id} item={item} onEdit={mulaiEdit} onDelete={hapus} busy={busy} />
        ))}
      </section>
    </main>
  );
}
