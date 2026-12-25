'use client';
import { useBahasa } from '@/components/Bahasa';

import { useState } from 'react';

// Aturan sama dengan DataPengurusDesaController di repo PA1-003: satu jabatan hanya boleh diisi satu orang.
const JABATAN = ['Kepala Desa', 'Sekretaris Desa', 'Bendahara', 'Kaur Umum', 'Kasi Pemerintahan', 'Kasi Pelayanan'];
const WARNA = ['#2f7d4f', '#c9662d', '#3c6fb0', '#9a4a8c', '#b08a1e', '#2c8a8f'];

const AWAL = [
  { id: 1, nama: 'Rudi Sitompul', jabatan: 'Kepala Desa', tugas: 'Memimpin pemerintahan desa.' },
  { id: 2, nama: 'Maria Simbolon', jabatan: 'Sekretaris Desa', tugas: 'Mengurus surat dan data warga.' },
  { id: 3, nama: 'Daniel Hutapea', jabatan: 'Bendahara', tugas: 'Mencatat keuangan desa.' },
];
const KOSONG = { nama: '', jabatan: '', tugas: '' };
const inisial = (nama) => nama.split(/\s+/).map((k) => k[0]).join('').slice(0, 2).toUpperCase();

export default function DemoDesa() {
  const { t } = useBahasa();

  const [pengurus, setPengurus] = useState(AWAL);
  const [tampilan, setTampilan] = useState('sekretaris');
  const [isian, setIsian] = useState(KOSONG);
  const [ubah, setUbah] = useState(null);
  const [pesan, setPesan] = useState('Tambah pengurus, lalu lihat hasilnya di tampilan warga.');

  const terisi = (jabatan) => pengurus.some((p) => p.jabatan === jabatan && p.id !== ubah);
  const simpan = (e) => {
    e.preventDefault();
    const nama = isian.nama.trim();
    if (!nama || !isian.jabatan || !isian.tugas.trim()) {
      setPesan('Nama, jabatan, dan tugas wajib diisi.');
    } else if (terisi(isian.jabatan)) {
      setPesan(`Jabatan ${isian.jabatan} sudah terisi. Satu jabatan hanya untuk satu orang.`);
    } else if (ubah) {
      setPengurus(pengurus.map((p) => (p.id === ubah ? { ...p, ...isian, nama } : p)));
      setPesan(`Data ${nama} berhasil diperbarui.`);
      batal();
    } else {
      setPengurus([...pengurus, { id: Date.now(), ...isian, nama }]);
      setPesan(`Data ${nama} berhasil ditambahkan.`);
      setIsian(KOSONG);
    }
  };
  const mulaiUbah = (p) => {
    setUbah(p.id);
    setIsian({ nama: p.nama, jabatan: p.jabatan, tugas: p.tugas });
    setPesan(`Mengubah data ${p.nama}.`);
  };
  const hapus = (p) => {
    setPengurus(pengurus.filter((x) => x.id !== p.id));
    if (ubah === p.id) batal();
    setPesan(`Data ${p.nama} dihapus.`);
  };
  const batal = () => {
    setUbah(null);
    setIsian(KOSONG);
  };
  const ganti = (kunci) => (e) => setIsian({ ...isian, [kunci]: e.target.value });
  const urut = [...pengurus].sort((a, b) => JABATAN.indexOf(a.jabatan) - JABATAN.indexOf(b.jabatan));

  return (
    <div className="panggung desa">
      <div className="desa-tab" role="group" aria-label={t("Pilih tampilan")}>
        {[["sekretaris", t("Sekretaris")], ["warga", t("Warga")]].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={tampilan === k} onClick={() => setTampilan(k)}>{label}</button>
        ))}
      </div>

      {tampilan === 'sekretaris' ? (
        <div className="desa-admin">
          <form className="desa-form" onSubmit={simpan}>
            <label>{t("Nama")}<input value={isian.nama} maxLength={40} onChange={ganti("nama")} /></label>
            <label>{t("Jabatan")}<select value={isian.jabatan} onChange={ganti("jabatan")}>
                <option value="">{t("Pilih jabatan")}</option>
                {JABATAN.map((j) => <option key={j} value={j}>{t(j)}{terisi(j) ? t(" (terisi)") : ''}</option>)}
              </select>
            </label>
            <label>{t("Tugas")}<input value={isian.tugas} maxLength={60} onChange={ganti("tugas")} /></label>
            <div className="desa-aksi">
              <button type="submit" className="tombol tombol-gelap">{ubah ? t("Simpan perubahan") : t("Tambah pengurus")}</button>
              {ubah && <button type="button" className="tombol tombol-garis-gelap" onClick={batal}>{t("Batal")}</button>}
            </div>
          </form>
          <p className="pesan" aria-live="polite">{t(pesan)}</p>
          <ul className="desa-daftar">
            {urut.map((p) => (
              <li key={p.id}>
                <div><b>{p.nama}</b><span>{t(p.jabatan)}</span></div>
                <button type="button" aria-label={`Ubah ${p.nama}`} onClick={() => mulaiUbah(p)}>{t("Ubah")}</button>
                <button type="button" aria-label={`Hapus ${p.nama}`} onClick={() => hapus(p)}>{t("Hapus")}</button>
              </li>
            ))}
            {!urut.length && <li>{t("Belum ada pengurus. Tambahkan dari formulir di atas.")}</li>}
          </ul>
        </div>
      ) : (
        <div className="desa-warga">
          <h4>{t("Pengurus Desa")}</h4>
          <ul>
            {urut.map((p) => (
              <li key={p.id}>
                <i style={{ background: WARNA[JABATAN.indexOf(p.jabatan)] }}>{inisial(p.nama)}</i>
                <b>{p.nama}</b>
                <span>{t(p.jabatan)}</span>
                <small>{t(p.tugas)}</small>
              </li>
            ))}
          </ul>
          {!urut.length && <p>{t("Data pengurus desa belum tersedia.")}</p>}
        </div>
      )}
      <p className="catatan">{t("Nama dan jabatan hanya contoh. Data tersimpan di halaman ini saja, tanpa server.")}</p>
    </div>
  );
}
