'use client';
import { PilihBahasa } from '@/components/Bahasa';
import { useBahasa } from '@/components/Bahasa';

import { useEffect, useRef } from 'react';
import { aturAnimasi, useAnimasi } from './gerak';
import SuaraDanau from './SuaraDanau';

const DASAR_TOBA = 505; // kedalaman maksimum Danau Toba dalam meter

export default function Navigasi() {
  const { t } = useBahasa();

  const animasi = useAnimasi();
  const navRef = useRef(null);
  const meterRef = useRef(null);

  useEffect(() => {
    const hitung = () => {
      const permukaan = innerHeight * 0.6;
      const dasar = document.documentElement.scrollHeight - innerHeight;
      const t = Math.min(1, Math.max(0, (scrollY - permukaan) / Math.max(1, dasar - permukaan)));
      meterRef.current.textContent = Math.round(t * DASAR_TOBA);
      navRef.current.classList.toggle('terendam', scrollY > innerHeight * 0.86);
    };
    hitung();
    addEventListener('scroll', hitung, { passive: true });
    addEventListener('resize', hitung);
    return () => {
      removeEventListener('scroll', hitung);
      removeEventListener('resize', hitung);
    };
  }, []);

  return (
    <nav ref={navRef} className="navigasi" aria-label={t("Bagian halaman")}>
      <a href="#atas" className="kedalaman" title={t("Kembali ke permukaan")}>
        <b ref={meterRef}>0</b>{t(" m")}<span className="hanya-pembaca">{t(" di bawah permukaan, kembali ke atas")}</span>
      </a>
      <a href="#commit">Commit</a>
      <a href="#proyek">{t("Proyek")}</a>
      <a href="#keahlian">{t("Keahlian")}</a>
      <a href="#tentang">{t("Tentang")}</a>
      <a href="#sertifikat">{t("Sertifikat")}</a>
      <a href="#kontak">{t("Kontak")}</a>
      <div className="alat"><PilihBahasa />
        <button type="button" className="suara" aria-label={animasi ? t("Jeda animasi") : t("Hidupkan animasi")} title={animasi ? t("Jeda animasi") : t("Hidupkan animasi")} onClick={() => aturAnimasi(!animasi)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={animasi ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : 'M8 5l11 7-11 7z'} fill="currentColor" /></svg>
        </button>
        <SuaraDanau />
      </div>
    </nav>
  );
}
