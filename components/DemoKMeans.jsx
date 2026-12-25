'use client';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useMemo, useRef, useState } from 'react';
import { pelanggan } from '@/data/pelanggan';

const WARNA = ['#e8432d', '#1f5fae', '#0f8a6c', '#c27a00', '#8a3fb0', '#d42a7b', '#3c4a57', '#0a93b5'];
const L = 640;
const T = 430;
const keX = (v) => 56 + ((v - 10) / 130) * (L - 76);
const keY = (v) => T - 48 - (v / 100) * (T - 68);
const dariX = (x) => 10 + ((x - 56) / (L - 76)) * 130;
const dariY = (y) => ((T - 48 - y) / (T - 68)) * 100;
const jarak2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

const kelompokkan = (pusat) =>
  pelanggan.map((p) => pusat.reduce((unggul, c, i) => (jarak2(p, c) < jarak2(p, pusat[unggul]) ? i : unggul), 0));

// Satu langkah K-Means: pindahkan setiap pusat ke rata-rata anggotanya.
function langkah(pusat) {
  const milik = kelompokkan(pusat);
  return pusat.map((c, i) => {
    const anggota = pelanggan.filter((_, n) => milik[n] === i);
    if (!anggota.length) return c;
    return [0, 1].map((s) => anggota.reduce((jumlah, p) => jumlah + p[s], 0) / anggota.length);
  });
}

const PUSAT_AWAL = [[40, 50], [48, 55], [56, 45], [64, 52], [72, 48]]; // sengaja berdempetan supaya gerakannya terlihat
const pusatAcak = (k) => Array.from({ length: k }, () => [...pelanggan[Math.floor(Math.random() * pelanggan.length)]]);

export default function DemoKMeans() {
  const { t, lang } = useBahasa();

  const [pusat, setPusat] = useState(PUSAT_AWAL);
  const [putaran, setPutaran] = useState(0);
  const [jalan, setJalan] = useState(false);
  const svgRef = useRef(null);
  const [seret, setSeret] = useState(null);

  const milik = useMemo(() => kelompokkan(pusat), [pusat]);
  const sebaran = useMemo(() => Math.round(pelanggan.reduce((s, p, i) => s + jarak2(p, pusat[milik[i]]), 0)), [pusat, milik]);
  const berikut = useMemo(() => langkah(pusat), [pusat]);
  const selesai = berikut.every((c, i) => jarak2(c, pusat[i]) < 0.0001);

  const maju = () => {
    setPusat(berikut);
    setPutaran((n) => n + 1);
  };
  useEffect(() => {
    if (!jalan) return undefined;
    if (selesai) {
      setJalan(false);
      return undefined;
    }
    const id = setTimeout(maju, 650);
    return () => clearTimeout(id);
  });

  const mulaiUlang = (k) => {
    setJalan(false);
    setPutaran(0);
    setPusat(pusatAcak(k));
  };
  const pindahkan = (i, x, y) => {
    setJalan(false);
    setPutaran(0);
    const batas = (v, a, b) => Math.min(b, Math.max(a, v));
    setPusat((lama) => lama.map((c, n) => (n === i ? [batas(x, 10, 140), batas(y, 0, 100)] : c)));
  };
  const geser = (e) => {
    if (seret === null) return;
    const k = svgRef.current.getBoundingClientRect();
    pindahkan(seret, dariX(((e.clientX - k.left) / k.width) * L), dariY(((e.clientY - k.top) / k.height) * T));
  };
  const tombolPanah = (e, i) => {
    const arah = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, 3], ArrowDown: [0, -3] }[e.key];
    if (!arah) return;
    e.preventDefault();
    pindahkan(i, pusat[i][0] + arah[0], pusat[i][1] + arah[1]);
  };

  return (
    <div className="panggung klaster">
      <svg ref={svgRef} viewBox={`0 0 ${L} ${T}`} role="group" aria-label={t("Sebaran 200 pelanggan menurut pendapatan dan skor belanja")} onPointerMove={geser} onPointerUp={() => setSeret(null)} onPointerLeave={() => setSeret(null)}>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1="56" x2={L - 20} y1={keY(v)} y2={keY(v)} className="kisi" />
            <text x="46" y={keY(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        {[20, 60, 100, 140].map((v) => <text key={v} x={keX(v)} y={T - 24} textAnchor="middle">{v}</text>)}
        <text x={L - 20} y={T - 4} textAnchor="end">{t("Pendapatan (ribu dolar per tahun)")}</text>
        <text x="56" y="14">{t("Skor belanja")}</text>
        {pelanggan.map((p, i) => (
          <g key={i}>
            <line x1={keX(p[0])} y1={keY(p[1])} x2={keX(pusat[milik[i]][0])} y2={keY(pusat[milik[i]][1])} stroke={WARNA[milik[i]]} className="tali" />
            <circle cx={keX(p[0])} cy={keY(p[1])} r="5" fill={WARNA[milik[i]]} className="orang" />
          </g>
        ))}
        {pusat.map((c, i) => (
          <g
            key={i}
            className={`pusat${seret === i ? ' diseret' : ''}`}
            style={{ transform: `translate(${keX(c[0])}px, ${keY(c[1])}px)` }}
            tabIndex={0}
            role="button"
            aria-label={`Pusat kelompok ${i + 1}, geser dengan tombol panah`}
            onKeyDown={(e) => tombolPanah(e, i)}
            onPointerDown={(e) => {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
              setSeret(i);
            }}
          >
            <circle r="24" fill="transparent" />
            <circle r="14" fill={WARNA[i]} stroke="#fff" strokeWidth="4" />
          </g>
        ))}
      </svg>
      <div className="klaster-kendali">
        <label htmlFor="jumlah-k">{pusat.length}{t(" kelompok")}</label>
        <input id="jumlah-k" type="range" min="2" max="8" value={pusat.length} onChange={(e) => mulaiUlang(Number(e.target.value))} />
        <button type="button" className="tombol tombol-gelap" disabled={selesai && !jalan} onClick={() => setJalan(!jalan)}>{jalan ? t("Jeda") : t("Jalankan")}</button>
        <button type="button" className="tombol tombol-garis-gelap" disabled={selesai || jalan} onClick={maju}>{t("Satu langkah")}</button>
        <button type="button" className="tombol tombol-garis-gelap" onClick={() => mulaiUlang(pusat.length)}>{t("Acak pusat")}</button>
      </div>
      <p className="klaster-status" aria-live="polite">
        {selesai ? (lang === "en" ? `Completed after ${putaran} steps.` : `Selesai setelah ${putaran} langkah.`) : (lang === "en" ? `Step ${putaran}.` : `Langkah ${putaran}.`)}{t(" Total jarak kuadrat ke pusat: ")}<b>{sebaran.toLocaleString('id-ID')}</b>
      </p>
      <p className="catatan">{t("Data Mall Customers dari notebook saya. Seret lingkaran besar untuk memindahkan pusatnya.")}</p>
    </div>
  );
}
