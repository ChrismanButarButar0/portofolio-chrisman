'use client';

import { useState } from 'react';
import { keahlian, proyekKeahlian } from '@/data/profil';

// Sentuh satu gelembung untuk tahu proyeknya, atau pilih proyek untuk menyalakan semua gelembungnya.
export default function Keahlian() {
  const [pilihan, setPilihan] = useState(null);
  const semua = keahlian.flatMap((k) => k.isi);
  const terpilih = semua.find(([nama]) => nama === pilihan);
  const menyala = ([nama, ...proyek]) => nama === pilihan || proyek.includes(pilihan);

  let keterangan = 'Sentuh gelembung untuk melihat di proyek mana saya memakainya.';
  if (terpilih) {
    const [nama, ...proyek] = terpilih;
    keterangan = proyek.length ? `${nama} saya pakai di ${proyek.join(' dan ')}.` : `${nama} belum saya pakai di proyek pada halaman ini.`;
  } else if (pilihan) {
    keterangan = `${pilihan} memakai ${semua.filter(menyala).length} keahlian yang menyala.`;
  }
  const pilih = (nama) => setPilihan(nama === pilihan ? null : nama);

  return (
    <section id="keahlian" className="keahlian" aria-labelledby="judul-keahlian">
      <h2 id="judul-keahlian">Keahlian</h2>
      <div className="keahlian-proyek" role="group" aria-label="Nyalakan keahlian menurut proyek">
        {proyekKeahlian.map((p) => (
          <button key={p} type="button" className="tombol tombol-garis" aria-pressed={pilihan === p} onClick={() => pilih(p)}>{p}</button>
        ))}
      </div>
      <p className="keahlian-keterangan" aria-live="polite">{keterangan}</p>
      <div className={`gelembung-semua${pilihan ? ' ada-pilihan' : ''}`}>
        {keahlian.map((k, baris) => (
          <div key={k.bidang} className="gelembung-baris">
            <h3>{k.bidang}</h3>
            <ul>
              {k.isi.map((s, i) => (
                <li key={s[0]} style={{ '--tunda': `${-((baris * 7 + i * 5) % 11) * 0.6}s` }}>
                  <button type="button" className="gelembung" aria-pressed={pilihan === s[0]} data-nyala={menyala(s) || undefined} onClick={() => pilih(s[0])}>{s[0]}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
