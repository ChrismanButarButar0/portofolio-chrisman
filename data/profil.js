// Semua teks tentang diri Anda ada di sini. Kolom kontak yang kosong tidak ditampilkan.
export const profil = {
  nama: 'Chrisman Pangeran Toga Butar-Butar',
  github: 'https://github.com/ChrismanButarButar0',
  email: 'crismanpangeran@gmail.com',
  linkedin: '', // contoh: 'https://www.linkedin.com/in/...'
  whatsapp: '', // contoh: '6281234567890'. Nomor di sini bisa dilihat siapa saja di internet.
};

export const perjalanan = [
  {
    nama: 'Institut Teknologi Del',
    peran: 'D3 Teknologi Informasi, IPK 3,49 dari 4,00',
    waktu: 'Sep 2024 sampai Sep 2027 (perkiraan lulus)',
  },
  {
    nama: 'Del English Club',
    peran: 'Anggota. Rutin berlatih berbicara, berdiskusi, dan presentasi dalam bahasa Inggris.',
    waktu: 'Agu 2024 sampai Jun 2025',
  },
  {
    nama: 'Inauguration, Dies Natalis & Graduation Ceremony',
    peran: 'Panitia IT Del, divisi Almamater Appreciation Program & Exhibition.',
    waktu: 'Masih berjalan',
  },
];

const PERPUS = 'Perpustakaan Akper HKBP';
const KANTUK = 'Pendeteksi kantuk';
const DESA = 'Website desa';
const PIANO = 'pianosheet';
const CERTAN = 'CERTAN';

export const proyekKeahlian = [PERPUS, KANTUK, CERTAN, DESA, PIANO];

// Setiap keahlian: nama, lalu proyek tempat keahlian itu dipakai.
export const keahlian = [
  { bidang: 'Bahasa', isi: [['PHP', PERPUS, DESA], ['Python', KANTUK, CERTAN, PIANO], ['Dart', KANTUK], ['JavaScript', PERPUS], ['C']] },
  { bidang: 'Backend', isi: [['Laravel', PERPUS, DESA], ['Laravel Sanctum', PERPUS], ['REST API', PERPUS], ['MySQL', PERPUS, DESA]] },
  { bidang: 'Frontend', isi: [['HTML', PERPUS, DESA], ['CSS', PERPUS, DESA], ['Bootstrap', PERPUS, DESA], ['Tailwind CSS', PERPUS], ['jQuery', PERPUS]] },
  { bidang: 'AI', isi: [['PyTorch', PIANO], ['TensorFlow', KANTUK, CERTAN], ['TensorFlow Lite', KANTUK], ['MediaPipe', KANTUK], ['scikit-learn', CERTAN]] },
  { bidang: 'Mobile dan alat', isi: [['Flutter', KANTUK], ['Docker', PERPUS], ['Docker Compose', PERPUS], ['GitHub', PERPUS, CERTAN, DESA], ['Linux (WSL2)', PIANO]] },
];

// bukti: tautan publik badge Credly (https://www.credly.com/badges/...). Kosong = tombol cek tidak tampil.
export const sertifikat = [
  { nama: 'AWS Certified Developer, Associate', penerbit: 'Amazon Web Services', terbit: 'Nov 2026', sampai: 'Nov 2029', bukti: '' },
  { nama: 'OCI Certified AI Foundations Associate', penerbit: 'Oracle', terbit: 'Sep 2026', sampai: 'Sep 2028', bukti: '' },
  { nama: 'Agentic AI Certified Foundations Associate', penerbit: 'Oracle', terbit: 'Sep 2026', sampai: 'Sep 2028', bukti: '' },
  { nama: 'OCI for Sunbird Ed Specialty', penerbit: 'Oracle', terbit: 'Sep 2026', sampai: 'Sep 2028', bukti: '' },
];

// Angka diambil dari keluaran notebook di repo CERTAN.
export const hasilNotebook = [
  { topik: 'Klasifikasi SMS spam', cara: 'TF-IDF dan Naive Bayes', hasil: '97,9%', satuan: 'akurasi uji' },
  { topik: 'Fashion-MNIST', cara: 'Jaringan saraf Keras', hasil: '88,5%', satuan: 'akurasi uji' },
  { topik: 'Regresi linear berganda', cara: 'scikit-learn', hasil: '0,873', satuan: 'R²' },
];
