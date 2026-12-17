'use client';

import { useSyncExternalStore } from 'react';

// Satu tempat untuk menyalakan dan menjeda semua animasi.
// Awalnya mengikuti pengaturan perangkat, lalu mengikuti pilihan pengunjung.
const KUNCI = 'animasi';
const pendengar = new Set();
let pilihan;

function bacaPilihan() {
  if (pilihan === undefined) {
    try {
      pilihan = localStorage.getItem(KUNCI);
    } catch {
      pilihan = null;
    }
    if (pilihan) document.documentElement.dataset.animasi = pilihan;
  }
  return pilihan ? pilihan === 'nyala' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function aturAnimasi(nyala) {
  pilihan = nyala ? 'nyala' : 'jeda';
  document.documentElement.dataset.animasi = pilihan;
  try {
    localStorage.setItem(KUNCI, pilihan);
  } catch {
    // Tanpa penyimpanan, pilihan berlaku sampai halaman ditutup.
  }
  pendengar.forEach((kabari) => kabari());
}

const berlangganan = (kabari) => {
  pendengar.add(kabari);
  return () => pendengar.delete(kabari);
};

export const useAnimasi = () => useSyncExternalStore(berlangganan, bacaPilihan, () => true);

// requestAnimationFrame yang dibatasi sekitar 60 gambar per detik, supaya layar 120 atau 144 Hz tidak bekerja dua kali lipat.
export function buatPutaran(kerja) {
  let id = 0;
  let lalu = 0;
  const putar = (ms) => {
    id = requestAnimationFrame(putar);
    if (ms - lalu < 12.9) return;
    const jeda = ms - lalu;
    lalu = ms;
    kerja(ms, jeda);
  };
  return {
    mulai() {
      if (id) return;
      lalu = performance.now();
      id = requestAnimationFrame(putar);
    },
    berhenti() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
