import { commitPerRepo } from '@/data/commit';

export const REPO = {
  'perpustakaan-hkbp': { label: 'Perpustakaan HKBP', warna: '#ff7a3c', sirip: '#ffb27a' },
  'PA1-003': { label: 'Desa Taon Marisi', warna: '#8fe36a', sirip: '#c9f5b3' },
  CERTAN: { label: 'CERTAN', warna: '#f3f7ee', sirip: '#b9dcd8' },
  'GOO-PA2': { label: 'GOO-PA2', warna: '#ffd84d', sirip: '#fff0a8' },
  PA1_Kel03: { label: 'PA1_Kel03', warna: '#ff9fc4', sirip: '#ffd3e3' },
};

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const daftarCommit = Object.entries(commitPerRepo)
  .flatMap(([repo, tanggal]) =>
    Object.entries(tanggal).flatMap(([hari, jumlah]) => Array.from({ length: jumlah }, () => ({ repo, hari }))),
  )
  .sort((a, b) => a.hari.localeCompare(b.hari));

export const jumlahPerRepo = Object.keys(REPO).map((repo) => ({
  repo,
  jumlah: daftarCommit.filter((c) => c.repo === repo).length,
}));

export function tulisTanggal(hari, lang = "id") {
  const [tahun, bulan, tanggal] = hari.split('-').map(Number);
  const namaBulan = lang === "en" ? new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(tahun, bulan - 1, tanggal))) : BULAN[bulan - 1];
  return `${tanggal} ${namaBulan} ${tahun}`;
}

// Kolom barisan: satu bulan satu kolom. Bulan kosong di antara commit tetap ditampilkan, kecuali jeda panjang 2025.
export const kolomBulan = (() => {
  const kunci = [...new Set(daftarCommit.map((c) => c.hari.slice(0, 7)))];
  const tahunIni = kunci.filter((k) => k.startsWith('2026')).map((k) => Number(k.slice(5)));
  const rentang = [];
  for (let b = Math.min(...tahunIni); b <= Math.max(...tahunIni); b += 1) rentang.push(`2026-${String(b).padStart(2, '0')}`);
  return [...kunci.filter((k) => !k.startsWith('2026')), ...rentang].map((k) => ({
    kunci: k,
    label: BULAN[Number(k.slice(5)) - 1],
    tahun: k.slice(0, 4),
    jumlah: daftarCommit.filter((c) => c.hari.startsWith(k)).length,
  }));
})();

export function buatKawanan(lebar, tinggi) {
  const urutan = {};
  return daftarCommit.map((commit) => {
    const bulan = commit.hari.slice(0, 7);
    urutan[bulan] = (urutan[bulan] ?? -1) + 1;
    const arah = Math.random() * Math.PI * 2;
    return {
      ...commit,
      kolom: kolomBulan.findIndex((k) => k.kunci === bulan),
      urutan: urutan[bulan],
      x: Math.random() * lebar,
      y: Math.random() * tinggi,
      vx: Math.cos(arah),
      vy: Math.sin(arah) * 0.4,
      besar: 0.75 + Math.random() * 0.6,
      fase: Math.random() * 6.28,
    };
  });
}

export function gambarIkan(c, ikan, panjang, waktu, redup) {
  const { warna, sirip } = REPO[ikan.repo];
  const laju = Math.hypot(ikan.vx, ikan.vy);
  const kibas = Math.sin(waktu * (5 + laju * 4) + ikan.fase) * 0.32;
  const p = panjang;
  c.save();
  c.globalAlpha = redup;
  c.translate(ikan.x, ikan.y);
  c.rotate(Math.atan2(ikan.vy, Math.abs(ikan.vx) < 0.001 ? 0.001 : Math.abs(ikan.vx)) * (ikan.vx < 0 ? -1 : 1));
  if (ikan.vx < 0) c.scale(-1, 1);
  c.fillStyle = sirip;
  c.beginPath();
  c.moveTo(-p * 0.28, 0);
  c.quadraticCurveTo(-p * 0.46, p * (kibas * 0.4 - 0.08), -p * 0.62, p * (kibas - 0.24));
  c.quadraticCurveTo(-p * 0.5, p * kibas, -p * 0.6, p * (kibas + 0.22));
  c.quadraticCurveTo(-p * 0.44, p * (kibas * 0.4 + 0.08), -p * 0.28, 0);
  c.moveTo(-p * 0.12, -p * 0.14);
  c.quadraticCurveTo(0, -p * 0.36, p * 0.16, -p * 0.14);
  c.fill();
  c.fillStyle = warna;
  c.beginPath();
  c.moveTo(p * 0.42, 0);
  c.bezierCurveTo(p * 0.24, -p * 0.25, -p * 0.12, -p * 0.2, -p * 0.36, p * kibas * 0.14);
  c.bezierCurveTo(-p * 0.12, p * 0.2, p * 0.24, p * 0.23, p * 0.42, 0);
  c.fill();
  c.fillStyle = '#06283f';
  c.beginPath();
  c.arc(p * 0.25, -p * 0.04, Math.max(0.9, p * 0.035), 0, 6.3);
  c.fill();
  c.restore();
}
