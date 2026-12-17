// Izinkan halaman dibuka lewat alamat jaringan laptop (bukan hanya localhost) saat npm run dev.
// Tanpa ini, Next.js memblokir skrip pengembangan dan halaman tampak rusak.
const nextConfig = {
  allowedDevOrigins: ['172.30.144.1'],
};

export default nextConfig;
