'use client';

import { useEffect, useRef } from 'react';
import { buatPutaran, useAnimasi } from './gerak';
import { gambarIkan } from './ikan';

const acak = (a, b) => a + Math.random() * (b - a);

function gambarPerahu(c, perahu, malam, pantulan) {
  c.save();
  c.translate(perahu.x, perahu.y);
  c.rotate(perahu.miring * (pantulan ? -1 : 1));
  c.scale(perahu.hadap * perahu.besar, perahu.besar * (pantulan ? -0.8 : 1));
  c.globalAlpha = pantulan ? 0.3 : 1;
  // Badan perahu kayu
  c.fillStyle = '#5b2413';
  c.beginPath();
  c.moveTo(-62, -15);
  c.quadraticCurveTo(-46, 7, -24, 7);
  c.lineTo(30, 7);
  c.quadraticCurveTo(52, 6, 72, -24);
  c.quadraticCurveTo(44, -9, 0, -9);
  c.quadraticCurveTo(-40, -9, -62, -15);
  c.fill();
  c.strokeStyle = '#ffd27a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-57, -10);
  c.quadraticCurveTo(0, -1, 66, -18);
  c.stroke();
  // Pendayung
  const ayun = Math.sin(perahu.dayung) * 0.5;
  c.fillStyle = '#12394d';
  c.beginPath();
  c.moveTo(-26, -8);
  c.quadraticCurveTo(-27, -36, -15 + ayun * 4, -38);
  c.quadraticCurveTo(-4, -34, -6, -8);
  c.fill();
  c.fillStyle = '#a7623c';
  c.beginPath();
  c.arc(-13 + ayun * 5, -45, 7.5, 0, 6.3);
  c.fill();
  c.fillStyle = '#ffe1a1';
  c.beginPath();
  c.moveTo(-30 + ayun * 5, -47);
  c.lineTo(-13 + ayun * 5, -61);
  c.lineTo(4 + ayun * 5, -47);
  c.fill();
  c.strokeStyle = '#e8b070';
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(-8 + ayun * 6, -32);
  c.lineTo(10 + ayun * 26, 12);
  c.stroke();
  // Lentera menyala saat malam
  c.strokeStyle = '#5b2413';
  c.beginPath();
  c.moveTo(54, -17);
  c.lineTo(54, -44);
  c.stroke();
  if (malam > 0.05) {
    const sinar = c.createRadialGradient(54, -46, 2, 54, -46, 120);
    sinar.addColorStop(0, `rgb(255 205 110 / ${0.75 * malam})`);
    sinar.addColorStop(1, 'rgb(255 180 80 / 0)');
    c.fillStyle = sinar;
    c.fillRect(-70, -170, 250, 250);
  }
  c.fillStyle = malam > 0.3 ? '#fff0b8' : '#d9472b';
  c.beginPath();
  c.arc(54, -47, 6, 0, 6.3);
  c.fill();
  c.restore();
}

// Perahu, burung, ikan melompat, bintang jatuh, dan hujan, digambar di atas air.
export default function PenghuniDanau({ ufukY, suasana }) {
  const kanvasRef = useRef(null);
  const animasi = useAnimasi();

  useEffect(() => {
    if (!animasi) return undefined;
    const kanvas = kanvasRef.current;
    const wadah = kanvas.parentElement;
    const c = kanvas.getContext('2d');
    let lebar = 0;
    let tinggi = 0;
    let garisAir = 0;
    let kursor = null;
    let lompatBerikut = 4;
    let bintang = null;
    let bintangBerikut = 3;
    const riak = (x, y) => suasana.current.riak?.(x / lebar, 1 - y / tinggi);
    const perahu = { x: -90, y: 0, laju: 0, arah: 1, hadap: 1, miring: 0, dayung: 0, besar: 1, tujuan: 0.3, jejak: 0 };
    const burung = Array.from({ length: 9 }, (_, i) => ({ x: acak(-0.3, 0.5), y: acak(0.09, 0.3), vx: acak(26, 40), vy: 0, fase: i * 1.7, besar: acak(0.7, 1.2) }));
    const tetes = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), z: acak(0.5, 1) }));
    const pelompat = [];
    const percik = [];

    const ukur = () => {
      lebar = kanvas.clientWidth;
      tinggi = kanvas.clientHeight;
      garisAir = tinggi * (1 - ufukY);
      const skala = Math.min(devicePixelRatio || 1, 1.5);
      kanvas.width = lebar * skala;
      kanvas.height = tinggi * skala;
      c.setTransform(skala, 0, 0, skala, 0, 0);
    };
    const ciprat = (x, y, banyak = 12) => {
      riak(x, y);
      for (let i = 0; i < banyak; i += 1) percik.push({ x, y, alas: y + 3, vx: acak(-85, 85), vy: acak(-230, -70), r: acak(1.2, 3.2) });
    };
    const lompat = (x, y) => {
      if (pelompat.length > 5) return;
      const arah = Math.random() < 0.5 ? -1 : 1;
      const repo = ['perpustakaan-hkbp', 'CERTAN', 'GOO-PA2'][Math.floor(Math.random() ** 2 * 3)];
      pelompat.push({ x, y, alas: y, vx: arah * acak(70, 130), vy: -acak(290, 400), fase: 0, repo });
      ciprat(x, y);
    };

    const gambarBurung = (dt, t, malam) => {
      c.strokeStyle = '#0c2f45';
      c.lineCap = 'round';
      for (const b of burung) {
        const x = b.x * lebar;
        const y = b.y * tinggi;
        if (kursor && Math.hypot(kursor[0] - x, kursor[1] - y) < 110) {
          b.vx += Math.sign(x - kursor[0] || 1) * 900 * dt;
          b.vy -= 260 * dt;
        }
        b.vx += (33 - b.vx) * dt * 0.7;
        b.vy += ((0.2 - b.y) * 40 - b.vy) * dt * 0.6;
        b.x += (b.vx * dt) / lebar;
        b.y += (b.vy * dt) / tinggi + Math.sin(t + b.fase) * 0.00012;
        if (b.x > 1.1) b.x = acak(-0.4, -0.05);
        const kepak = Math.sin(t * (6 + Math.abs(b.vx) * 0.03) + b.fase) * 6;
        const s = b.besar * Math.min(1.2, 0.6 + lebar / 2400);
        c.globalAlpha = 0.85 * (1 - malam);
        c.lineWidth = 2.6 * s;
        c.beginPath();
        c.moveTo(x - 13 * s, y - kepak * s);
        c.quadraticCurveTo(x - 5 * s, y - 5 * s, x, y);
        c.quadraticCurveTo(x + 5 * s, y - 5 * s, x + 13 * s, y - kepak * s);
        c.stroke();
      }
      c.globalAlpha = 1;
    };

    const gambarBintangJatuh = (dt, t, malam) => {
      if (!bintang && malam > 0.8 && t > bintangBerikut) bintang = { x: acak(0.3, 1) * lebar, y: acak(0.02, 0.12) * tinggi, umur: 0 };
      if (!bintang) return;
      bintang.umur += dt;
      const maju = bintang.umur * 620;
      const ekor = c.createLinearGradient(bintang.x - maju, bintang.y + maju * 0.36, bintang.x - maju + 170, bintang.y + maju * 0.36 - 61);
      ekor.addColorStop(0, `rgb(255 255 255 / ${Math.max(0, 1 - bintang.umur)})`);
      ekor.addColorStop(1, 'rgb(255 255 255 / 0)');
      c.strokeStyle = ekor;
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(bintang.x - maju, bintang.y + maju * 0.36);
      c.lineTo(bintang.x - maju + 170, bintang.y + maju * 0.36 - 61);
      c.stroke();
      if (bintang.umur > 1) {
        bintang = null;
        bintangBerikut = t + acak(4, 9);
      }
    };

    const gerakkanPerahu = (dt, t) => {
      perahu.besar = lebar < 700 ? 0.62 : 0.95;
      perahu.y = garisAir + tinggi * 0.055 + Math.sin(t * 1.3) * 2.5;
      // Ikut kursor. Kalau kursor tidak ada, perahu berlayar bolak-balik sendiri.
      if (kursor) perahu.tujuan = kursor[0] / lebar;
      else if (Math.abs(perahu.tujuan * lebar - perahu.x) < 60) perahu.tujuan = perahu.tujuan > 0.5 ? acak(0.08, 0.4) : acak(0.6, 0.92);
      const selisih = perahu.tujuan * lebar - perahu.x;
      const ingin = Math.abs(selisih) < 40 ? 0 : Math.max(-150, Math.min(150, selisih * 0.6));
      perahu.laju += (ingin - perahu.laju) * dt * 1.2;
      perahu.x += perahu.laju * dt;
      if (Math.abs(perahu.laju) > 8) perahu.arah = Math.sign(perahu.laju);
      perahu.hadap += (perahu.arah - perahu.hadap) * Math.min(1, dt * 7);
      perahu.miring = Math.sin(t * 1.1) * 0.035 - (perahu.laju / 150) * 0.05;
      perahu.dayung += dt * (1 + Math.abs(perahu.laju) * 0.035);
      perahu.jejak += Math.abs(perahu.laju) * dt;
      if (perahu.jejak > 62) {
        perahu.jejak = 0;
        riak(perahu.x - Math.sign(perahu.laju) * 40, perahu.y + 6);
      }
    };

    const gambarLompatan = (dt, t) => {
      for (const ikan of pelompat) {
        ikan.vy += 620 * dt;
        ikan.x += ikan.vx * dt;
        ikan.y += ikan.vy * dt;
        if (ikan.y > ikan.alas && ikan.vy > 0) {
          ikan.selesai = true;
          ciprat(ikan.x, ikan.alas, 16);
        } else {
          gambarIkan(c, { ...ikan, vx: ikan.vx / 60, vy: ikan.vy / 60 }, lebar < 700 ? 34 : 48, t, 1);
        }
      }
      c.fillStyle = '#f2fdff';
      for (const p of percik) {
        p.vy += 620 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        c.globalAlpha = 0.85;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, 6.3);
        c.fill();
      }
      c.globalAlpha = 1;
      pelompat.splice(0, pelompat.length, ...pelompat.filter((i) => !i.selesai));
      percik.splice(0, percik.length, ...percik.filter((p) => p.y < p.alas));
    };

    const gambarHujan = (dt, lebat) => {
      if (lebat < 0.02) return;
      c.strokeStyle = '#e4f4ff';
      c.lineWidth = 1.3;
      c.globalAlpha = 0.42 * lebat;
      c.beginPath();
      for (const h of tetes) {
        h.y += dt * 1.5 * h.z;
        h.x -= dt * 0.12 * h.z;
        if (h.y > 1) {
          h.y = -0.05;
          h.x = Math.random() * 1.15;
        }
        c.moveTo(h.x * lebar, h.y * tinggi);
        c.lineTo(h.x * lebar - 3 * h.z, h.y * tinggi + 26 * h.z);
      }
      c.stroke();
      c.globalAlpha = 1;
    };

    const putaran = buatPutaran((ms, jeda) => {
      const dt = Math.min(0.04, jeda / 1000);
      const t = ms / 1000;
      const { malam, hujan } = suasana.current;
      lompatBerikut -= dt;
      if (lompatBerikut < 0) {
        lompat(acak(0.1, 0.9) * lebar, garisAir + tinggi * acak(0.03, 0.1));
        lompatBerikut = acak(3, 6.5);
      }
      c.clearRect(0, 0, lebar, tinggi);
      gambarBurung(dt, t, Math.max(malam, hujan));
      gambarBintangJatuh(dt, t, malam * (1 - hujan));
      gerakkanPerahu(dt, t);
      gambarPerahu(c, { ...perahu, y: perahu.y + 10 }, 0, true);
      gambarPerahu(c, perahu, malam, false);
      gambarLompatan(dt, t);
      gambarHujan(dt, hujan);
    });

    const posisi = (e) => {
      const k = wadah.getBoundingClientRect();
      return [e.clientX - k.left, e.clientY - k.top];
    };
    const gerak = (e) => { kursor = posisi(e); };
    const pergi = () => { kursor = null; };
    const klik = (e) => {
      const [x, y] = posisi(e);
      if (e.target.tagName === 'CANVAS' && y > garisAir) lompat(x, y);
    };
    const pengamatUkuran = new ResizeObserver(ukur);
    pengamatUkuran.observe(kanvas);
    const pengamatLayar = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) putaran.mulai();
      else putaran.berhenti();
    });
    pengamatLayar.observe(kanvas);
    wadah.addEventListener('pointermove', gerak);
    wadah.addEventListener('pointerleave', pergi);
    wadah.addEventListener('click', klik);
    return () => {
      putaran.berhenti();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, kanvas.width, kanvas.height);
      pengamatUkuran.disconnect();
      pengamatLayar.disconnect();
      wadah.removeEventListener('pointermove', gerak);
      wadah.removeEventListener('pointerleave', pergi);
      wadah.removeEventListener('click', klik);
    };
  }, [suasana, ufukY, animasi]);

  return <canvas ref={kanvasRef} className="penghuni" aria-hidden="true" />;
}
