'use client';
import { useBahasa } from '@/components/Bahasa';

import { useState } from 'react';

// Aturan yang sama dengan Order.php dan OrderController.php di repo perpustakaan-hkbp.
const MAKS_BUKU = 3;
const LAMA_PINJAM = 3;
const LAMA_PERPANJANG = 3;
const MAKS_PERPANJANG = 3;

const hitungDenda = (telat) => Math.min(telat, 3) * 2000 + Math.max(0, telat - 3) * 5000;
const rupiah = (n) => `Rp\u00a0${n.toLocaleString('id-ID')}`;

const RAK = [
  { judul: 'Anatomi Dasar', warna: '#1f5fae', tinggi: 92, tebal: 1.25 },
  { judul: 'Farmakologi', warna: '#e8432d', tinggi: 80, tebal: 1 },
  { judul: 'Gizi Klinik', warna: '#f5b82e', tinggi: 88, tebal: 0.85, gelap: true },
  { judul: 'Keperawatan Anak', warna: '#0f7d6c', tinggi: 100, tebal: 1.35 },
  { judul: 'Etika Profesi', warna: '#6b3fa0', tinggi: 76, tebal: 0.8 },
  { judul: 'Jurnal Kesehatan', warna: '#fffaf0', tinggi: 94, tebal: 0.7, gelap: true },
  { judul: 'Gawat Darurat', warna: '#c81e5b', tinggi: 86, tebal: 1.15 },
  { judul: 'Mikrobiologi', warna: '#0b3a55', tinggi: 96, tebal: 1 },
];

export default function DemoPerpustakaan() {
  const { t, lang } = useBahasa();

  const [hari, setHari] = useState(0);
  const [pinjaman, setPinjaman] = useState([]);
  const [pesan, setPesan] = useState('Tarik satu buku dari rak untuk meminjamnya.');

  const pinjam = (judul) => {
    if (pinjaman.length >= MAKS_BUKU) {
      setPesan(`Anda sudah meminjam ${MAKS_BUKU} buku. Maksimal ${MAKS_BUKU} buku!`);
      return;
    }
    setPinjaman([...pinjaman, { judul, tempo: hari + LAMA_PINJAM, perpanjang: 0 }]);
    setPesan(`${judul} dipinjam ${LAMA_PINJAM} hari. Coba majukan harinya.`);
  };
  const perpanjang = (p) => {
    if (p.perpanjang >= MAKS_PERPANJANG) {
      setPesan(`Maksimal perpanjangan sudah ${MAKS_PERPANJANG} kali.`);
    } else if (hari > p.tempo) {
      setPesan('Sudah melewati jatuh tempo, tidak bisa perpanjang. Silakan kembalikan buku dan bayar denda.');
    } else {
      setPinjaman(pinjaman.map((x) => (x === p ? { ...p, tempo: p.tempo + LAMA_PERPANJANG, perpanjang: p.perpanjang + 1 } : x)));
      setPesan(`${p.judul} diperpanjang ${LAMA_PERPANJANG} hari, perpanjangan ke-${p.perpanjang + 1} dari ${MAKS_PERPANJANG}.`);
    }
  };
  const kembalikan = (p) => {
    const denda = hitungDenda(Math.max(0, hari - p.tempo));
    setPinjaman(pinjaman.filter((x) => x !== p));
    setPesan(denda ? `${p.judul} kembali ke rak. Denda ${rupiah(denda)}.` : `${p.judul} kembali tepat waktu, tanpa denda.`);
  };

  return (
    <div className="panggung perpus">
      <div className="rak">
        {RAK.map((b) => {
          const dipinjam = pinjaman.some((p) => p.judul === b.judul);
          return (
            <button
              key={b.judul}
              type="button"
              className="buku"
              disabled={dipinjam}
              aria-label={dipinjam ? `${b.judul}, sedang dipinjam` : `Pinjam ${b.judul}`}
              style={{ '--warna': b.warna, '--tinta': b.gelap ? '#0b2a3d' : '#fff', height: `${b.tinggi}%`, flexGrow: b.tebal }}
              onClick={() => pinjam(b.judul)}
            >
              <span>{t(b.judul)}</span>
            </button>
          );
        })}
      </div>
      <div className="meja">
        <div className="meja-hari">
          <strong>{t("Hari ke-")}{hari}</strong>
          <button type="button" className="tombol tombol-gelap" onClick={() => setHari(hari + 1)}>{t("Maju sehari")}</button>
        </div>
        <p className="pesan" aria-live="polite">{t(pesan)}</p>
        <ul>
          {pinjaman.map((p) => {
            const telat = Math.max(0, hari - p.tempo);
            return (
              <li key={p.judul}>
                <div>
                  <b>{t(p.judul)}</b>
                  <span className={telat ? "telat" : undefined}>
                    {lang === "en" ? (telat ? `Overdue by ${telat} days, fine ${rupiah(hitungDenda(telat))}` : `Return by day ${p.tempo}`) : (telat ? `Terlambat ${telat} hari, denda ${rupiah(hitungDenda(telat))}` : `Kembali paling lambat hari ke-${p.tempo}`)}
                  </span>
                </div>
                <button type="button" aria-label={`Perpanjang ${p.judul}`} onClick={() => perpanjang(p)}>{t("Perpanjang")}</button>
                <button type="button" aria-label={`Kembalikan ${p.judul}`} onClick={() => kembalikan(p)}>{t("Kembalikan")}</button>
              </li>
            );
          })}
        </ul>
        <p className="catatan">{t("Aturan pinjam dan denda sama dengan kode aslinya. Judul buku hanya contoh, dan persetujuan admin dilewati.")}</p>
      </div>
    </div>
  );
}
