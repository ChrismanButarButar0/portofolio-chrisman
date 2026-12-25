'use client';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useRef, useState } from 'react';
import { buatPutaran, useAnimasi } from './gerak';
import { REPO, buatKawanan, daftarCommit, gambarIkan, jumlahPerRepo, kolomBulan, tulisTanggal } from './ikan';

// Menentukan arah satu ikan: ikut kawanan, jaga jarak, kejar pakan, dan jauhi tepi.
function arahkan(ikan, semua, pakan, batasAir, waktu, senter) {
  let [pusatX, pusatY, arahX, arahY, jauhX, jauhY, teman] = [0, 0, 0, 0, 0, 0, 0];
  for (const lain of semua) {
    const dx = lain.x - ikan.x;
    const dy = lain.y - ikan.y;
    const j2 = dx * dx + dy * dy;
    if (lain === ikan || j2 > 12000) continue;
    if (j2 < 2600) {
      jauhX -= dx / (j2 + 20);
      jauhY -= dy / (j2 + 20);
    }
    if (lain.repo === ikan.repo) {
      pusatX += dx;
      pusatY += dy;
      arahX += lain.vx;
      arahY += lain.vy;
      teman += 1;
    }
  }
  if (teman) {
    ikan.vx += (pusatX / teman) * 0.0002 + (arahX / teman - ikan.vx) * 0.03;
    ikan.vy += (pusatY / teman) * 0.0002 + (arahY / teman - ikan.vy) * 0.03;
  }
  ikan.vx += jauhX * 1.1;
  ikan.vy += jauhY * 1.1 - ikan.vy * 0.012;

  let sasaran = null;
  let dekat = 420;
  for (const butir of pakan) {
    const j = Math.hypot(butir.x - ikan.x, butir.y - ikan.y);
    if (j < dekat) [sasaran, dekat] = [butir, j];
  }
  if (sasaran) {
    ikan.vx += ((sasaran.x - ikan.x) / (dekat + 1)) * 0.16;
    ikan.vy += ((sasaran.y - ikan.y) / (dekat + 1)) * 0.16;
    if (dekat < 12) sasaran.habis = true;
  }
  // Arus kecil yang berbeda untuk tiap ikan, supaya kawanan tidak membeku jadi satu gumpalan.
  ikan.vx += Math.sin(waktu * 0.37 + ikan.fase * 5) * 0.035;
  ikan.vy += Math.cos(waktu * 0.53 + ikan.fase * 3) * 0.016;
  // Di luar kolam, ikan penasaran pada cahaya kursor dan mengitarinya.
  if (senter) {
    const dx = senter[0] - ikan.x;
    const dy = senter[1] - ikan.y;
    const j = Math.hypot(dx, dy) + 1;
    const tarik = j > 170 ? 0.03 : -0.05;
    ikan.vx += (dx / j) * tarik;
    ikan.vy += (dy / j) * tarik;
  }
  if (ikan.x < batasAir.kiri) ikan.vx += 0.07;
  if (ikan.x > batasAir.kanan) ikan.vx -= 0.07;
  if (ikan.y < batasAir.atas) ikan.vy += 0.09;
  if (ikan.y > batasAir.bawah) ikan.vy -= 0.09;

  const laju = Math.hypot(ikan.vx, ikan.vy) || 1;
  const batas = Math.min(sasaran ? 3.6 : 1.5, Math.max(0.55, laju));
  ikan.vx *= batas / laju;
  ikan.vy *= batas / laju;
}

export default function Kawanan() {
  const { t, lang } = useBahasa();

  const kanvasRef = useRef(null);
  const kolamRef = useRef(null);
  const keadaan = useRef({ berbaris: false, pilihan: null, pakan: [], penunjuk: null, kursor: null, gambar: () => {} });
  const animasi = useAnimasi();
  const [berbaris, setBerbaris] = useState(false);
  const [pilihan, setPilihan] = useState(null);

  useEffect(() => {
    Object.assign(keadaan.current, { berbaris, pilihan });
    keadaan.current.gambar();
  }, [berbaris, pilihan]);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    const c = kanvas.getContext('2d');
    const diam = !animasi;
    const s = keadaan.current;
    let lebar = innerWidth;
    let tinggi = innerHeight;
    let hitungan = 0;
    let panjangGulir = 1;
    let terang = 0.2;
    const kawanan = buatKawanan(lebar, tinggi);
    const kawananLatar = kawanan.filter((_, i) => i % 4 === 0);
    const fontTeks = getComputedStyle(document.body).fontFamily;
    const buih = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2 }));

    const plankton = Array.from({ length: lebar < 700 ? 40 : 80 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.8, fase: Math.random() * 6.28, nyala: 0 }));
    const jejak = [];

    const ikutiKursor = (e) => {
      const sebelum = s.kursor;
      s.kursor = [e.clientX, e.clientY];
      const cepat = sebelum ? Math.hypot(e.clientX - sebelum[0], e.clientY - sebelum[1]) : 0;
      if (cepat > 7 && jejak.length < 70) jejak.push({ x: e.clientX, y: e.clientY, r: 1.5 + Math.random() * 4.5, umur: 0 });
    };
    const kursorPergi = () => { s.kursor = null; };

    // Senter di kursor, gelembung jejaknya, dan plankton yang menyala saat didekati.
    const lukisCahaya = (t) => {
      const gelap = Math.min(1, Math.max(0, scrollY / panjangGulir - 0.12) * 1.8);
      if (s.kursor) {
        const [x, y] = s.kursor;
        const jauh = Math.min(420, lebar * 0.55);
        const sinar = c.createRadialGradient(x, y, 0, x, y, jauh);
        sinar.addColorStop(0, `rgb(120 226 226 / ${0.1 + 0.2 * gelap})`);
        sinar.addColorStop(1, 'rgb(120 226 226 / 0)');
        c.fillStyle = sinar;
        c.fillRect(x - jauh, y - jauh, jauh * 2, jauh * 2);
      }
      if (gelap) for (const p of plankton) {
        const x = (p.x + Math.sin(t * 0.2 + p.fase) * 0.012) * lebar;
        const y = (p.y + Math.cos(t * 0.16 + p.fase) * 0.014) * tinggi;
        const dekat = s.kursor && Math.hypot(x - s.kursor[0], y - s.kursor[1]) < 190;
        p.nyala += ((dekat ? 1 : 0.12 + 0.12 * Math.sin(t * 0.9 + p.fase * 7)) - p.nyala) * (dekat ? 0.14 : 0.02);
        c.globalAlpha = Math.max(0, p.nyala) * gelap;
        c.fillStyle = '#2ee6c8';
        c.beginPath();
        c.arc(x, y, p.r * (1 + p.nyala), 0, 6.3);
        c.fill();
        c.globalAlpha *= 0.2;
        c.beginPath();
        c.arc(x, y, p.r * 5 * p.nyala + 1, 0, 6.3);
        c.fill();
      }
      c.strokeStyle = '#e4fbfa';
      c.lineWidth = 1.4;
      for (const b of jejak) {
        b.umur += 0.012;
        b.y -= 0.7 + b.r * 0.22;
        c.globalAlpha = Math.max(0, 0.65 * (1 - b.umur));
        c.beginPath();
        c.arc(b.x + Math.sin(b.umur * 14 + b.r) * 4, b.y, b.r, 0, 6.3);
        c.stroke();
      }
      while (jejak.length && jejak[0].umur > 1) jejak.shift();
      c.globalAlpha = 1;
    };

    const ukur = () => {
      lebar = innerWidth;
      tinggi = innerHeight;
      const skala = Math.min(devicePixelRatio || 1, 1.5);
      kanvas.width = lebar * skala;
      kanvas.height = tinggi * skala;
      c.setTransform(skala, 0, 0, skala, 0, 0);
      if (diam) lukis(0);
    };

    // Tempat setiap ikan saat berbaris menjadi grafik batang per bulan.
    const susunan = (kotak) => {
      const kiri = Math.max(16, kotak.left);
      const lebarKolom = (Math.min(lebar - 16, kotak.right) - kiri) / kolomBulan.length;
      const perBaris = lebarKolom > 46 ? 3 : 2;
      const puncak = Math.ceil(Math.max(...kolomBulan.map((k) => k.jumlah)) / perBaris);
      const sel = (lebarKolom * 0.9) / perBaris;
      const tinggiBaris = Math.min(sel * 0.72, (kotak.height - 96) / puncak);
      const alas = kotak.bottom - 62;
      return {
        kiri, lebarKolom, alas, perBaris, tinggiBaris,
        panjang: Math.min(sel * 0.86, tinggiBaris * 1.9, 30),
        titik: (ikan) => [
          kiri + ikan.kolom * lebarKolom + lebarKolom * 0.05 + sel * ((ikan.urutan % perBaris) + 0.5),
          alas - tinggiBaris * (Math.floor(ikan.urutan / perBaris) + 0.5),
        ],
      };
    };

    const tulisSumbu = (b) => {
      c.textAlign = 'center';
      c.fillStyle = '#e6f6f5';
      const tinggiKolom = (k) => Math.ceil(k.jumlah / b.perBaris) * b.tinggiBaris;
      kolomBulan.forEach((k, i) => {
        const x = b.kiri + (i + 0.5) * b.lebarKolom;
        c.font = `700 ${b.lebarKolom < 46 ? 13 : 16}px ${fontTeks}`;
        const label = lang === "en" ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(k.kunci.slice(5)) - 1] : k.label;
        c.fillText(b.lebarKolom < 30 ? label[0] : label, x, b.alas + 22);
        c.fillText(k.jumlah, x, b.alas - tinggiKolom(k) - 8);
        if (i === 0 || kolomBulan[i - 1].tahun !== k.tahun) {
          c.font = `400 13px ${fontTeks}`;
          c.fillText(b.lebarKolom < 46 ? `’${k.tahun.slice(2)}` : k.tahun, x, b.alas + 41);
        }
      });
    };

    const tulisLabel = (ikan) => {
      const teks = `${REPO[ikan.repo].label}, ${tulisTanggal(ikan.hari, lang)}`;
      c.font = `700 15px ${fontTeks}`;
      c.textAlign = 'left';
      const w = c.measureText(teks).width + 24;
      const x = Math.min(lebar - w - 8, Math.max(8, ikan.x - w / 2));
      const y = ikan.y - 52;
      c.fillStyle = '#fffaf0';
      c.beginPath();
      c.roundRect(x, y, w, 32, 16);
      c.fill();
      c.fillStyle = '#06283f';
      c.fillText(teks, x + 12, y + 21);
    };

    const lukis = (ms) => {
      const t = ms / 1000;
      if (hitungan % 60 === 0) panjangGulir = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      hitungan += 1;
      const kotak = kolamRef.current.getBoundingClientRect();
      const diKolam = kotak.top < tinggi * 0.55 && kotak.bottom > tinggi * 0.45;
      terang += ((diKolam ? 1 : 0.3) - terang) * (diam ? 1 : 0.06);
      // Di luar kolam cukup seperempat ikan yang terlihat: lebih ringan, dan teks lebih mudah dibaca.
      const penuh = Math.max(0, (terang - 0.32) / 0.68);
      const terlihat = penuh > 0.02 || diKolam ? kawanan : kawananLatar;
      const barisan = s.berbaris && kotak.top < tinggi && kotak.bottom > 0 ? susunan(kotak) : null;
      c.clearRect(0, 0, lebar, tinggi);
      if (!diam) lukisCahaya(t);

      c.fillStyle = '#d5f3f1';
      for (const b of buih) {
        if (!diam) b.y = b.y < -0.02 ? 1.02 : b.y - 0.0004 * b.r;
        c.globalAlpha = 0.22;
        c.beginPath();
        c.arc((b.x + Math.sin(t * 0.5 + b.r * 9) * 0.004) * lebar, b.y * tinggi, b.r, 0, 6.3);
        c.fill();
      }
      c.globalAlpha = 1;

      s.pakan = s.pakan.filter((p) => !p.habis && p.y < tinggi);
      c.fillStyle = '#ffe9a6';
      for (const p of s.pakan) {
        p.y += 0.45;
        c.beginPath();
        c.arc(p.x, p.y, 3.2, 0, 6.3);
        c.fill();
      }

      // Di kolam, ikan tetap di bawah judul dan di atas tombol.
      const batasAir = { kiri: 60, kanan: lebar - 60, atas: diKolam ? kotak.top + 45 : 110, bawah: diKolam ? Math.min(tinggi, kotak.bottom) - 45 : tinggi - 60 };
      const dasar = lebar < 700 ? 24 : 34;
      let terdekat = null;
      let jarak = 34;
      terlihat.forEach((ikan, i) => {
        if (barisan) {
          const [x, y] = barisan.titik(ikan);
          const laju = diam ? 1 : 0.075;
          const dx = (x - ikan.x) * laju;
          ikan.x += dx;
          ikan.y += (y - ikan.y) * laju;
          ikan.vx = Math.abs(dx) > 0.6 ? Math.sign(dx) * 1.2 : 0.5;
          ikan.vy = 0;
        } else if (!diam) {
          // Arah dihitung bergantian, separuh kawanan tiap gambar. Gerak majunya tetap setiap gambar.
          if ((i + hitungan) % 2) arahkan(ikan, terlihat, s.pakan, batasAir, t, diKolam ? null : s.kursor);
          ikan.x += ikan.vx;
          ikan.y += ikan.vy;
        }
        if (s.penunjuk && diKolam) {
          const j = Math.hypot(ikan.x - s.penunjuk[0], ikan.y - s.penunjuk[1]);
          if (j < jarak) [terdekat, jarak] = [ikan, j];
        }
      });
      for (const ikan of terlihat) {
        const redup = s.pilihan && s.pilihan !== ikan.repo ? 0.14 : 1;
        const latar = kawananLatar.includes(ikan) ? terang : penuh;
        const panjang = barisan ? barisan.panjang : dasar * ikan.besar;
        gambarIkan(c, ikan, ikan === terdekat ? panjang * 1.35 : panjang, t, latar * redup);
      }
      if (barisan) tulisSumbu(barisan);
      if (terdekat) tulisLabel(terdekat);
    };

    const putaran = buatPutaran((ms) => {
      // Di atas permukaan (hero) kanvas tertutup danau, jadi tidak perlu digambar.
      if (scrollY > innerHeight * 0.1) lukis(ms);
    });
    s.gambar = () => diam && lukis(0);
    ukur();
    addEventListener('resize', ukur);
    if (diam) {
      addEventListener('scroll', s.gambar, { passive: true });
    } else {
      addEventListener('pointermove', ikutiKursor, { passive: true });
      document.documentElement.addEventListener('pointerleave', kursorPergi);
      putaran.mulai();
    }
    return () => {
      putaran.berhenti();
      removeEventListener('resize', ukur);
      removeEventListener('scroll', s.gambar);
      removeEventListener('pointermove', ikutiKursor);
      document.documentElement.removeEventListener('pointerleave', kursorPergi);
    };
  }, [animasi, lang]);

  const beriMakan = (x, y) => {
    for (let i = 0; i < 9; i += 1) {
      keadaan.current.pakan.push({ x: x + (Math.random() - 0.5) * 90, y: y + (Math.random() - 0.5) * 40 });
    }
  };
  const tunjuk = (e) => {
    keadaan.current.penunjuk = [e.clientX, e.clientY];
    keadaan.current.gambar();
  };
  const beriMakanDiTengah = () => {
    const k = kolamRef.current.getBoundingClientRect();
    beriMakan(k.left + k.width / 2, k.top + k.height * 0.35);
  };

  return (
    <>
      <canvas ref={kanvasRef} className="kawanan-kanvas" aria-hidden="true" />
      <section className="kawanan" id="commit" aria-labelledby="judul-commit">
        <div className="kawanan-kepala">
          <h2 id="judul-commit">{daftarCommit.length}{t(" commit, ")}{daftarCommit.length}{t(" ikan")}</h2>
          <p>{t("Setiap ikan adalah satu commit saya di GitHub. Dekati seekor untuk melihat repo dan tanggalnya, atau klik airnya untuk memberi makan.")}</p>
        </div>
        <div
          ref={kolamRef}
          className="kolam"
          onPointerMove={tunjuk}
          onPointerDown={tunjuk}
          onPointerLeave={() => {
            keadaan.current.penunjuk = null;
            keadaan.current.gambar();
          }}
          onClick={(e) => !berbaris && beriMakan(e.clientX, e.clientY)}
        />
        <div className="kawanan-kendali">
          <button type="button" className="tombol" aria-pressed={berbaris} onClick={() => setBerbaris(!berbaris)}>
            {berbaris ? t("Lepaskan ikan") : t("Baris menurut bulan")}
          </button>
          <button type="button" className="tombol tombol-garis" disabled={berbaris} onClick={beriMakanDiTengah}>{t("Beri makan")}</button>
          <div className="jenis" role="group" aria-label={t("Sorot satu repo")}>
            {jumlahPerRepo.map(({ repo, jumlah }) => (
              <button key={repo} type="button" aria-pressed={pilihan === repo} onClick={() => setPilihan(pilihan === repo ? null : repo)}>
                <i style={{ background: REPO[repo].warna }} />
                {REPO[repo].label} <b>{jumlah}</b>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
