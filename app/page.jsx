'use client';
import { useBahasa } from '@/components/Bahasa';
import Danau from '@/components/Danau';
import DemoKMeans from '@/components/DemoKMeans';
import DemoDesa from '@/components/DemoDesa';
import DemoPiano from '@/components/DemoPiano';
import DemoMata from '@/components/DemoMata';
import DemoPerpustakaan from '@/components/DemoPerpustakaan';
import Kawanan from '@/components/Kawanan';
import Keahlian from '@/components/Keahlian';
import Navigasi from '@/components/Navigasi';
import { hasilNotebook, perjalanan, profil, sertifikat } from '@/data/profil';

function Proyek({ judul, children, rincian, teknologi, tautan = [], demo, balik }) {
  const { t } = useBahasa();

  return (
    <article className={`proyek${balik ? ' balik' : ''}`}>
      <div className="proyek-teks">
        <h3>{t(judul)}</h3>
        {children}
        {rincian && (
          <details className="rincian">
            <summary>{t("Yang saya kerjakan")}</summary>
            <ul>{rincian.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        )}
        <p className="teknologi">{teknologi}</p>
        {tautan.map(([label, url]) => <a key={url} href={url}>{label}</a>)}
      </div>
      {demo}
    </article>
  );
}

export default function Halaman() {
  const { t } = useBahasa();

  return (
    <div className="halaman">
      <Navigasi />
      <Danau />
      <main>
        <Kawanan />

        <section id="proyek" aria-labelledby="judul-proyek">
          <h2 id="judul-proyek" className="judul-proyek">{t("Proyek yang bisa dimainkan")}</h2>

          <Proyek
            judul="Perpustakaan Akper HKBP"
            teknologi="Laravel 12, PHP, MySQL, Laravel Sanctum, Docker Compose, Bootstrap, Tailwind CSS, jQuery"
            rincian={[
              t("Controller dan model untuk koleksi, peminjaman, anggota, berita, repositori tugas akhir, dan arsip dokumen."),
              t("Integrasi aplikasi utama dengan microservice autentikasi lewat REST API bertoken untuk login, registrasi, dan pembaruan profil."),
              t("Konfigurasi Docker Compose untuk microservice autentikasi dan database MySQL."),
              t("Verifikasi email anggota lewat antrean Laravel, serta ekspor laporan dashboard ke PDF dan CSV."),
            ]}
            tautan={[
              [t("Kode di GitHub"), 'https://github.com/ikyycassano0-droid/perpustakaan-hkbp'],
              [t("Versi awalnya, GOO-PA2"), 'https://github.com/ChrismanButarButar0/GOO-PA2'],
            ]}
            demo={<DemoPerpustakaan />}
          >
            <p>{t("Sistem perpustakaan untuk akademi keperawatan: mahasiswa meminjam dan memperpanjang buku, admin menyetujui, dan denda dihitung otomatis. Karya tulis ilmiah juga diunggah dan diperiksa di sini.")}</p>
            <p>{t("Saya backend developer di tim ini, Januari sampai Juni 2026. Dari 132 commit, 90 milik saya.")}</p>
          </Proyek>

          <Proyek
            balik
            judul="Pendeteksi kantuk pengemudi"
            teknologi="Python, MediaPipe, TensorFlow (LSTM), TensorFlow Lite, Flutter, Dart"
            rincian={[
              t("Pipeline dari awal sampai akhir: MediaPipe membaca titik wajah, lalu diolah menjadi 17 fitur mata, mulut, dan gerakan kepala."),
              t("Model LSTM dilatih dengan dataset UTA-RLDD (60 subjek) dan divalidasi 5-fold per subjek, jadi tidak ada subjek yang bocor ke data uji."),
              t("Deteksi menguap yang membedakan menguap dari berbicara, diuji dengan dataset YawDD."),
            ]}
            demo={<DemoMata />}
          >
            <p>{t("Tugas akhir yang saya kerjakan sejak Agustus 2026. Aplikasi HP membaca wajah pengemudi lewat kamera, lalu memberi peringatan dini saat ia mengantuk.")}</p>
            <p>{t("Semuanya berjalan langsung di ponsel Android, sekitar 24 FPS dalam cahaya cukup. Demo ini menunjukkan aturan cepat yang menangkap mata yang tertutup terlalu lama.")}</p>
          </Proyek>

          <Proyek
            judul="CERTAN, catatan belajar AI"
            teknologi="Python, pandas, scikit-learn, TensorFlow, Jupyter"
            tautan={[[t("Notebook di GitHub"), 'https://github.com/ChrismanButarButar0/CERTAN']]}
            demo={<DemoKMeans />}
          >
            <p>{t("Kumpulan praktikum kuliah Kecerdasan Buatan, dari membersihkan data sampai jaringan saraf. K-Means ini salah satunya, ditulis ulang supaya prosesnya terlihat.")}</p>
            <dl className="hasil">
              {hasilNotebook.map((h) => (
                <div key={h.topik}>
                  <dt>{t(h.topik)}<span>{t(h.cara)}</span></dt>
                  <dd>{h.hasil}<span>{t(h.satuan)}</span></dd>
                </div>
              ))}
            </dl>
          </Proyek>

          <Proyek
            balik
            judul="Website Desa Taon Marisi"
            teknologi="Laravel 10, PHP, MySQL, Blade, Bootstrap, Laravel Socialite"
            tautan={[[t("Kode di GitHub"), 'https://github.com/Paulus2024/PA1-003']]}
            rincian={[
              t("CRUD galeri dan data pengurus desa, dari model, migrasi, controller, sampai halamannya."),
              t("CRUD alat pertanian BUMDes beserta tabel database-nya."),
              t("Tampilan dashboard sekretaris desa, dan perbaikan tampilan galeri, informasi, serta halaman tentang desa."),
            ]}
            demo={<DemoDesa />}
          >
            <p>{t("Proyek Akhir 1 di IT Del: website untuk sebuah desa. Warga membaca berita, melihat galeri dan pengurus desa, serta meminjam alat pertanian milik BUMDes. Sekretaris desa mengelola semuanya dari dashboard.")}</p>
            <p>{t("Dikerjakan berlima, April sampai Juni 2025. Saya membuat 70 dari 248 commit, dengan akun Someone4562.")}</p>
          </Proyek>

          <Proyek
            judul="pianosheet, lagu menjadi partitur piano"
            teknologi="Python, PyTorch, Transkun, Beat This!, music21, MuseScore, Gradio, WSL2"
            rincian={[
              t("Alur penuh: ffmpeg, deteksi piano solo atau lagu lengkap (PANNs), transkripsi nada, lalu tempo dan birama (Beat This!)."),
              t("Kuantisasi, pembagian tangan kanan dan kiri, deteksi akor, serta tiga tingkat kesulitan: mudah, sedang, mahir."),
              t("Keluaran PDF not balok lewat MuseScore, PDF not angka buatan sendiri, MIDI, MusicXML, dan audio pratinjau."),
              t("Antarmuka web dengan Gradio. Model terberat bisa dijalankan di GPU Hugging Face supaya laptop 4 GB VRAM tetap sanggup."),
            ]}
            demo={<DemoPiano />}
          >
            <p>{t("Proyek pribadi sejak November 2026. Unggah lagu MP3 atau MP4, lalu keluar partitur piano: not balok, not angka, MIDI, dan versi mudah sampai mahir.")}</p>
            <p>{t("Logika notasinya dijaga oleh 180 fungsi tes. Kodenya privat dan bisa saya tunjukkan saat wawancara.")}</p>
          </Proyek>
        </section>

        <Keahlian />

        <section id="tentang" className="tentang" aria-labelledby="judul-tentang">
          <div className="jendela">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/foto.webp" alt={`Foto ${profil.nama}`} width="480" height="480" loading="lazy" decoding="async" />
          </div>
          <div>
            <h2 id="judul-tentang">{t("Pendidikan dan organisasi")}</h2>
            <ul>
              {perjalanan.map((p) => (
                <li key={p.nama}>
                  <b>{p.nama}</b>
                  <span>{t(p.peran)}</span>
                  <span className="teknologi">{t(p.waktu)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="sertifikat" className="sertifikat" aria-labelledby="judul-sertifikat">
          <h2 id="judul-sertifikat">{t("Sertifikat")}</h2>
          {sertifikat.some((s) => s.bukti) && (
            <p className="sertifikat-info">{t("Setiap sertifikat bisa dicek langsung di Credly, layanan badge resmi yang dipakai AWS dan Oracle.")}</p>
          )}
          <ul>
            {sertifikat.map((s) => (
              <li key={s.nama}>
                <b>{s.nama}</b>
                <span>{s.penerbit}</span>
                <span>{t(s.terbit)}{t(" sampai ")}{t(s.sampai)}</span>
                {s.bukti && <a className="cek" href={s.bukti}>{t("Cek keaslian di Credly")}</a>}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="kontak" className="dasar">
        <h2>{t("Anda sampai di dasar danau")}</h2>
        <p>{t("Saya mencari magang enam bulan di bidang IT, mulai Februari sampai 2 Agustus 2027. Lokasinya bebas, termasuk luar negeri.")}</p>
        <div className="kontak">
          {profil.email && <a className="tombol" href={`mailto:${profil.email}`}>{profil.email}</a>}
          {profil.linkedin && <a className="tombol" href={profil.linkedin}>LinkedIn</a>}
          {profil.whatsapp && <a className="tombol" href={`https://wa.me/${profil.whatsapp}`}>WhatsApp</a>}
          <a className="tombol" href={profil.github}>GitHub ChrismanButarButar0</a>
          <a className="tombol tombol-garis" href="#atas">{t("Naik ke permukaan")}</a>
        </div>
        <div className="ganggang" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} style={{ '--t': `${70 + ((i * 47) % 110)}px`, '--d': `${-((i * 13) % 40) / 10}s` }} />
          ))}
        </div>
      </footer>
    </div>
  );
}
