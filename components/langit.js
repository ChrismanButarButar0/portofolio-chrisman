// Warna langit dan air untuk setiap jam. Nilai di antara dua jam dicampur otomatis.
const WARNA = [
  { jam: 0, atas: '#060d2b', ufuk: '#1b2f63', bukit: '#0a1433', air: '#07203c', huruf: '#ffd79a', cahaya: '#dfe8ff' },
  { jam: 4.8, atas: '#101a4a', ufuk: '#47508f', bukit: '#111b42', air: '#0b2a4a', huruf: '#ffd79a', cahaya: '#dfe8ff' },
  { jam: 6.2, atas: '#4b6cb7', ufuk: '#ffc2a6', bukit: '#3b3f78', air: '#174a68', huruf: '#fff3df', cahaya: '#ffe0a8' },
  { jam: 8.5, atas: '#1583cf', ufuk: '#bfe9f2', bukit: '#14606b', air: '#075365', huruf: '#ff4a26', cahaya: '#fff6d6' },
  { jam: 15.5, atas: '#0f7ac8', ufuk: '#c9ecec', bukit: '#12595f', air: '#075365', huruf: '#ff4a26', cahaya: '#fff6d6' },
  { jam: 17.9, atas: '#5a3b8f', ufuk: '#ff9a62', bukit: '#472a5e', air: '#3a2a5c', huruf: '#fff0d2', cahaya: '#ffd07a' },
  { jam: 19.2, atas: '#141a4d', ufuk: '#7a4a86', bukit: '#151640', air: '#12254a', huruf: '#ffd79a', cahaya: '#dfe8ff' },
  { jam: 24, atas: '#060d2b', ufuk: '#1b2f63', bukit: '#0a1433', air: '#07203c', huruf: '#ffd79a', cahaya: '#dfe8ff' },
];

const keRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function warnaLangit(jam) {
  const i = Math.max(1, WARNA.findIndex((w) => w.jam >= jam));
  const a = WARNA[i - 1];
  const b = WARNA[i];
  const t = (jam - a.jam) / (b.jam - a.jam);
  const hasil = {};
  for (const nama of ['atas', 'ufuk', 'bukit', 'air', 'huruf', 'cahaya']) {
    const dari = keRgb(a[nama]);
    const ke = keRgb(b[nama]);
    hasil[nama] = dari.map((v, n) => v + (ke[n] - v) * t);
  }
  // Matahari terbit pukul 6 dan terbenam pukul 18; bulan mengisi sisanya.
  const siang = jam >= 6 && jam < 18;
  const jalan = siang ? (jam - 6) / 12 : ((jam + 6) % 24) / 12;
  hasil.benda = [0.06 + 0.88 * jalan, Math.sin(Math.PI * jalan)];
  hasil.malam = Math.min(1, Math.max(0, jam < 12 ? (6 - jam) / 1.4 : (jam - 18) / 1.4));
  return hasil;
}

// Jam saat ini di Danau Toba (WIB, UTC+7) sebagai angka desimal.
export function jamToba() {
  const d = new Date();
  return (d.getUTCHours() + 7 + d.getUTCMinutes() / 60) % 24;
}

export function tulisJam(jam) {
  const menit = Math.round(jam * 60) % 1440;
  const dua = (n) => String(n).padStart(2, '0');
  return `${dua(Math.floor(menit / 60))}.${dua(menit % 60)}`;
}

export const keCss = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255)).join(' ')})`;
