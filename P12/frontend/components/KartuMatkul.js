import styles from "./kartu.module.css";

export default function KartuMatkul({ item, onEdit, onDelete, busy }) {
  return (
    <article className={styles.kartu}>
      <h2>{item.nama}</h2>
      <p>{item.kode} · {item.sks} SKS · {item.kategori?.nama}</p>
      {item.deskripsi && <p>{item.deskripsi}</p>}
      <button type="button" onClick={() => onEdit(item)} disabled={busy}>Ubah</button>{" "}
      <button type="button" onClick={() => onDelete(item)} disabled={busy}>Hapus</button>
    </article>
  );
}
