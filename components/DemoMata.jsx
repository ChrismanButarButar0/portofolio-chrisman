'use client';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useRef, useState } from 'react';
import { buatPutaran, useAnimasi } from './gerak';

const BATAS_EAR = 0.2; // di bawah ini mata dianggap tertutup
const BATAS_DETIK = 1; // tertutup selama ini berarti waspada
const REKAMAN = 180; // jumlah titik pada grafik

// Titik pada kurva kelopak: ujung kiri (70,180) ke ujung kanan (530,180), tinggi lengkung = puncak.
const diKurva = (t, puncak) => {
  const n = 1 - t;
  return [
    n ** 3 * 70 + 3 * n * n * t * 190 + 3 * n * t * t * 410 + t ** 3 * 530,
    (n ** 3 + t ** 3) * 180 + 3 * n * t * puncak,
  ];
};

// Enam titik mata dan eye aspect ratio: (|p2p6| + |p3p5|) / (2 |p1p4|).
function ukurMata(buka) {
  const atas = 205 - 185 * buka;
  const bawah = 212 + 78 * buka;
  const titik = [[70, 180], diKurva(0.3, atas), diKurva(0.7, atas), [530, 180], diKurva(0.7, bawah), diKurva(0.3, bawah)];
  const jarak = (a, b) => Math.hypot(titik[a][0] - titik[b][0], titik[a][1] - titik[b][1]);
  return { atas, bawah, titik, ear: (jarak(1, 5) + jarak(2, 4)) / (2 * jarak(0, 3)) };
}

const garisMata = (m) => `M70 180C190 ${m.atas} 410 ${m.atas} 530 180C410 ${m.bawah} 190 ${m.bawah} 70 180Z`;
const AWAL = ukurMata(1);

export default function DemoMata() {
  const { t } = useBahasa();

  const svgRef = useRef(null);
  const grafikRef = useRef(null);
  const earRef = useRef(null);
  const detikRef = useRef(null);
  const tahanRef = useRef(false);
  const suaraRef = useRef(null);
  const animasi = useAnimasi();
  const [waspada, setWaspada] = useState(false);
  const [suara, setSuara] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    const cari = (s) => svg.querySelector(s);
    const bagian = { bola: cari('#celah path'), garis: cari('.kelopak'), lipat: cari('.lipat'), iris: cari('.iris'), titik: [...svg.querySelectorAll('.titik')] };
    const lihat = { x: 0, y: 0, kex: 0, key: 0 };
    const riwayat = new Array(REKAMAN).fill(AWAL.ear);
    let buka = 1;
    let kedip = 2;
    let tertutup = 0;
    let status = false;

    const ikutiPenunjuk = (e) => {
      const k = svg.getBoundingClientRect();
      const dx = e.clientX - (k.left + k.width / 2);
      const dy = e.clientY - (k.top + k.height / 2);
      const j = Math.hypot(dx, dy) || 1;
      const kuat = Math.min(1, j / 320);
      lihat.kex = (dx / j) * 84 * kuat;
      lihat.key = (dy / j) * 34 * kuat;
    };

    const putaran = buatPutaran((ms, jeda) => {
      const dt = Math.min(0.05, jeda / 1000);
      kedip -= dt;
      if (kedip < -0.13) kedip = 2.2 + Math.random() * 3;
      const tujuan = tahanRef.current || (kedip < 0 && animasi) ? 0 : 1;
      buka += (tujuan - buka) * Math.min(1, dt * 22);
      lihat.x += (lihat.kex - lihat.x) * 0.12;
      lihat.y += (lihat.key - lihat.y) * 0.12;

      const m = ukurMata(buka);
      tertutup = m.ear < BATAS_EAR ? tertutup + dt : 0;
      bagian.bola.setAttribute('d', garisMata(m));
      bagian.garis.setAttribute('d', garisMata(m));
      bagian.lipat.setAttribute('d', `M84 138C190 ${m.atas * 0.86 - 34} 410 ${m.atas * 0.86 - 34} 516 138`);
      bagian.iris.setAttribute('transform', `translate(${300 + lihat.x} ${168 + lihat.y})`);
      bagian.titik.forEach((el, i) => {
        el.setAttribute('cx', m.titik[i][0]);
        el.setAttribute('cy', m.titik[i][1]);
      });
      riwayat.push(m.ear);
      riwayat.shift();
      grafikRef.current.setAttribute('points', riwayat.map((v, i) => `${((i / (REKAMAN - 1)) * 600).toFixed(1)},${(78 - v * 170).toFixed(1)}`).join(' '));
      earRef.current.textContent = m.ear.toFixed(2).replace('.', ',');
      detikRef.current.textContent = tertutup.toFixed(1).replace('.', ',');
      if (tertutup >= BATAS_DETIK !== status) {
        status = !status;
        setWaspada(status);
      }
    });

    const pengamat = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) putaran.mulai();
      else putaran.berhenti();
    });
    pengamat.observe(svg);
    const lepas = () => {
      tahanRef.current = false;
    };
    addEventListener('pointermove', ikutiPenunjuk);
    addEventListener('pointerup', lepas);
    addEventListener('pointercancel', lepas);
    addEventListener('blur', lepas);
    return () => {
      putaran.berhenti();
      pengamat.disconnect();
      removeEventListener('pointermove', ikutiPenunjuk);
      removeEventListener('pointerup', lepas);
      removeEventListener('pointercancel', lepas);
      removeEventListener('blur', lepas);
    };
  }, [animasi]);

  // Bunyi alarm, hanya saat waspada dan suara dinyalakan.
  useEffect(() => {
    const audio = suaraRef.current;
    if (!waspada || !suara || !audio) return undefined;
    const bunyi = () => {
      const nada = audio.createOscillator();
      const keras = audio.createGain();
      nada.type = 'square';
      nada.frequency.value = 880;
      keras.gain.setValueAtTime(0.07, audio.currentTime);
      keras.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22);
      nada.connect(keras).connect(audio.destination);
      nada.start();
      nada.stop(audio.currentTime + 0.24);
    };
    bunyi();
    const id = setInterval(bunyi, 340);
    return () => clearInterval(id);
  }, [waspada, suara]);

  const gantiSuara = () => {
    if (!suaraRef.current && window.AudioContext) suaraRef.current = new AudioContext();
    suaraRef.current?.resume();
    setSuara(!suara);
  };
  const tombolSpasi = (e, tekan) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    tahanRef.current = tekan;
  };

  return (
    <div className={`panggung mata${waspada ? ' waspada' : ''}`}>
      <button
        type="button"
        className="mata-tombol"
        aria-label={t("Tahan untuk menutup mata")}
        onPointerDown={() => { tahanRef.current = true; }}
        onKeyDown={(e) => tombolSpasi(e, true)}
        onKeyUp={(e) => tombolSpasi(e, false)}
        onBlur={() => { tahanRef.current = false; }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg ref={svgRef} viewBox="0 0 600 330" aria-hidden="true">
          <defs>
            <clipPath id="celah"><path d={garisMata(AWAL)} /></clipPath>
            <radialGradient id="warna-iris">
              <stop offset=".35" stopColor="#5b2f17" /><stop offset=".75" stopColor="#8a4d22" /><stop offset="1" stopColor="#3a1c0d" />
            </radialGradient>
          </defs>
          <path className="lipat" d="M84 138C190 -17 410 -17 516 138" />
          <g clipPath="url(#celah)">
            <rect width="600" height="330" fill="#fffdf8" />
            <g className="iris" transform="translate(300 168)">
              <circle r="84" fill="url(#warna-iris)" />
              <circle r="36" fill="#140a06" />
              <circle cx="26" cy="-30" r="15" fill="#fff" />
              <circle cx="-24" cy="28" r="7" fill="#fff" opacity=".6" />
            </g>
            <path d="M70 180C190 20 410 20 530 180V0H70Z" fill="none" />
          </g>
          <path className="kelopak" d={garisMata(AWAL)} />
          {AWAL.titik.map(([x, y], i) => <circle key={i} className="titik" cx={x} cy={y} r="9" />)}
        </svg>
      </button>
      <div className="mata-status">
        <strong aria-live="assertive">{waspada ? t("Waspada, mata tertutup!") : t("Tekan dan tahan matanya")}</strong>
        <button type="button" className="tombol tombol-gelap" aria-pressed={suara} onClick={gantiSuara}>
          {suara ? t("Matikan suara") : t("Nyalakan suara")}
        </button>
      </div>
      <svg className="mata-grafik" viewBox="0 0 600 84" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" x2="600" y1={78 - BATAS_EAR * 170} y2={78 - BATAS_EAR * 170} />
        <polyline ref={grafikRef} points="" />
      </svg>
      <p className="mata-angka">
        <span>{t("Bukaan mata (EAR) ")}<b ref={earRef}>{AWAL.ear.toFixed(2).replace('.', ',')}</b></span>
        <span>{t("Tertutup ")}<b ref={detikRef}>0,0</b>{t(" dari ")}{BATAS_DETIK}{t(" detik")}</span>
      </p>
      <p className="catatan">{t("Ilustrasi satu aturan saja, dihitung dari enam titik pada gambar. Kamera Anda tidak dipakai.")}</p>
    </div>
  );
}
