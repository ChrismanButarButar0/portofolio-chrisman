'use client';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useRef, useState } from 'react';

// Aturan not angka sama dengan angka.py di proyek pianosheet:
// do = tonika kunci, angka tanpa titik = oktaf do di sekitar C tengah,
// titik di atas/bawah = naik/turun oktaf, nada di luar tangga nada = angka dicoret "/".
const MAYOR = [0, 2, 4, 5, 7, 9, 11];
const NAMA = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const KUNCI = [['C', 0], ['D', 2], ['F', 5], ['G', 7], ['A', 9]];
const HURUF = 'awsedftgyhujkolp;'; // C4 sampai E5 di keyboard komputer
const NADA = Array.from({ length: 17 }, (_, i) => 60 + i);
const hitam = (m) => [1, 3, 6, 8, 10].includes(m % 12);
// Melodi lagu rakyat (Twinkle Twinkle Little Star), dalam C mayor.
const CONTOH = [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60];

function keAngka(midi, doPc) {
  const doMidi = 60 + doPc;
  const jarak = midi - doMidi;
  const dalam = ((jarak % 12) + 12) % 12;
  let derajat = MAYOR.indexOf(dalam);
  let coret = false;
  if (derajat < 0) {
    derajat = MAYOR.indexOf(dalam - 1);
    coret = true;
  }
  return { angka: derajat + 1, oktaf: Math.floor(jarak / 12), coret };
}

export default function DemoPiano() {
  const { t } = useBahasa();

  const [doPc, setDoPc] = useState(0);
  const [catatan, setCatatan] = useState([]);
  const [tekan, setTekan] = useState(null);
  const audioRef = useRef(null);
  const putarRef = useRef(null);

  const bunyi = (midi) => {
    try {
      audioRef.current ??= new AudioContext();
      const a = audioRef.current;
      a.resume();
      const t = a.currentTime;
      const keras = a.createGain();
      keras.gain.setValueAtTime(0.0001, t);
      keras.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
      keras.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      keras.connect(a.destination);
      [[1, 'triangle', 1], [2, 'sine', 0.25]].forEach(([kali, jenis, kuat]) => {
        const nada = a.createOscillator();
        const v = a.createGain();
        nada.type = jenis;
        nada.frequency.value = 440 * 2 ** ((midi - 69) / 12) * kali;
        v.gain.value = kuat;
        nada.connect(v).connect(keras);
        nada.start(t);
        nada.stop(t + 1.25);
      });
    } catch {
      // Tanpa suara pun not angka tetap ditulis.
    }
  };
  const main = (midi) => {
    bunyi(midi);
    setTekan(midi);
    setTimeout(() => setTekan((m) => (m === midi ? null : m)), 160);
    setCatatan((c) => [...c.slice(-23), midi]);
  };

  useEffect(() => {
    const tombol = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /input|select|textarea/i.test(e.target.tagName)) return;
      const i = HURUF.indexOf(e.key.toLowerCase());
      const panggung = document.querySelector('.piano');
      const k = panggung?.getBoundingClientRect();
      if (i < 0 || !k || k.bottom < 0 || k.top > innerHeight) return;
      main(NADA[i]);
    };
    addEventListener('keydown', tombol);
    return () => {
      removeEventListener('keydown', tombol);
      clearTimeout(putarRef.current);
    };
  }, []);

  const putarContoh = () => {
    clearTimeout(putarRef.current);
    setDoPc(0);
    setCatatan([]);
    const langkah = (i) => {
      if (i >= CONTOH.length) return;
      main(CONTOH[i]);
      putarRef.current = setTimeout(() => langkah(i + 1), i % 7 === 6 ? 760 : 420);
    };
    langkah(0);
  };

  const putih = NADA.filter((m) => !hitam(m));
  return (
    <div className="panggung piano">
      <div className="piano-angka" aria-live="polite" aria-label={t("Not angka")}>
        {catatan.length ? catatan.map((m, i) => {
          const a = keAngka(m, doPc);
          return (
            <span key={i} className={a.coret ? "coret" : undefined} title={NAMA[m % 12] + Math.floor(m / 12 - 1)}>
              <i>{Array.from({ length: Math.max(0, a.oktaf) }, (_, n) => <b key={n} />)}</i>
              {a.angka}
              <i>{Array.from({ length: Math.max(0, -a.oktaf) }, (_, n) => <b key={n} />)}</i>
            </span>
          );
        }) : <em>{t("Tekan tuts, not angkanya muncul di sini.")}</em>}
      </div>
      <div className="piano-tuts">
        {putih.map((m, i) => (
          <button key={m} type="button" className={`putih${tekan === m ? ' ditekan' : ''}`} aria-label={`Nada ${NAMA[m % 12]}`} onPointerDown={() => main(m)}>
            <span>{keAngka(m, doPc).coret ? '' : keAngka(m, doPc).angka}</span>
          </button>
        ))}
        {NADA.filter(hitam).map((m) => {
          const kiri = putih.filter((p) => p < m).length;
          return (
            <button key={m} type="button" className={`hitam${tekan === m ? ' ditekan' : ''}`} aria-label={`Nada ${NAMA[m % 12]}`}
              style={{ left: `calc(${(kiri / putih.length) * 100}% - ${(0.32 / putih.length) * 100}%)`, width: `${(0.64 / putih.length) * 100}%` }}
              onPointerDown={() => main(m)} />
          );
        })}
      </div>
      <div className="piano-kendali">
        <label htmlFor="do">{t("Do =")}</label>
        <select id="do" value={doPc} onChange={(e) => setDoPc(Number(e.target.value))}>
          {KUNCI.map(([n, pc]) => <option key={n} value={pc}>{n}</option>)}
        </select>
        <button type="button" className="tombol tombol-gelap" onClick={putarContoh}>{t("Putar contoh")}</button>
        <button type="button" className="tombol tombol-garis-gelap" disabled={!catatan.length} onClick={() => setCatatan([])}>{t("Hapus")}</button>
      </div>
      <p className="catatan">{t("Di komputer, tombol A sampai ; juga memainkan tuts. Ganti \"Do =\" untuk melihat angkanya berubah.")}</p>
    </div>
  );
}
