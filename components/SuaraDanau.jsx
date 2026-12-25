'use client';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useRef, useState } from 'react';

// Semua suara dibuat langsung di browser, tanpa file audio.
function buatSuara() {
  const audio = new AudioContext();
  const rekaman = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate);
  const data = rekaman.getChannelData(0);
  let halus = 0;
  for (let i = 0; i < data.length; i += 1) {
    halus = (halus + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = halus * 3.2;
  }
  // Samarkan sambungan supaya pengulangan tidak terdengar.
  const sambung = audio.sampleRate / 2;
  for (let i = 0; i < sambung; i += 1) {
    const t = i / sambung;
    data[data.length - sambung + i] = data[data.length - sambung + i] * (1 - t) + data[i] * t;
  }
  const sumber = audio.createBufferSource();
  Object.assign(sumber, { buffer: rekaman, loop: true, loopStart: 0.5 });

  const utama = audio.createGain();
  utama.gain.value = 0;
  utama.connect(audio.destination);
  const jalur = (jenis, frekuensi, keras) => {
    const saring = audio.createBiquadFilter();
    const volume = audio.createGain();
    Object.assign(saring, { type: jenis });
    saring.frequency.value = frekuensi;
    volume.gain.value = keras;
    sumber.connect(saring).connect(volume).connect(utama);
    return { saring, volume };
  };
  const ombak = jalur('lowpass', 900, 0.5);
  const hujan = jalur('highpass', 1400, 0);
  const ayunan = audio.createOscillator();
  const besarAyunan = audio.createGain();
  ayunan.frequency.value = 0.13;
  besarAyunan.gain.value = 0.22;
  ayunan.connect(besarAyunan).connect(ombak.volume.gain);
  ayunan.start();
  sumber.start();

  const gelembung = () => {
    const nada = audio.createOscillator();
    const volume = audio.createGain();
    const t = audio.currentTime;
    const awal = 260 + Math.random() * 380;
    nada.frequency.setValueAtTime(awal, t);
    nada.frequency.exponentialRampToValueAtTime(awal * 2.1, t + 0.11);
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    nada.connect(volume).connect(utama);
    nada.start(t);
    nada.stop(t + 0.15);
  };
  return { audio, utama, ombak, hujan, gelembung };
}

export default function SuaraDanau() {
  const { t } = useBahasa();

  const suaraRef = useRef(null);
  const [nyala, setNyala] = useState(false);

  useEffect(() => {
    if (!nyala) return undefined;
    const { audio, utama, ombak, hujan, gelembung } = suaraRef.current;
    const ke = (param, nilai) => param.setTargetAtTime(nilai, audio.currentTime, 0.35);
    ke(utama.gain, 0.6);
    // Makin dalam, suara air makin berat. Hujan hanya terdengar di permukaan.
    const id = setInterval(() => {
      const menyelam = Math.min(1, scrollY / innerHeight);
      const dasar = Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight));
      ke(ombak.saring.frequency, 900 - 560 * menyelam - 180 * dasar);
      ke(hujan.volume.gain, document.documentElement.dataset.hujan ? 1.5 * (1 - menyelam) : 0);
      if (menyelam > 0.7 && Math.random() < 0.2) gelembung();
    }, 220);
    return () => {
      clearInterval(id);
      ke(utama.gain, 0);
    };
  }, [nyala]);

  useEffect(() => () => { suaraRef.current?.audio.close(); }, []);

  const ganti = () => {
    suaraRef.current ??= buatSuara();
    suaraRef.current.audio.resume();
    setNyala(!nyala);
  };

  return (
    <button type="button" className="suara" aria-pressed={nyala} aria-label={t("Suara danau")} title={nyala ? t("Matikan suara danau") : t("Nyalakan suara danau")} onClick={ganti}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        <path d={nyala ? 'M16 9q2 3 0 6M19 6q4 6 0 12' : 'M16 9.5l5 5M21 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
