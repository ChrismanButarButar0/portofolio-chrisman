import { BahasaProvider } from '@/components/Bahasa';
import localFont from 'next/font/local';
import './globals.css';

const anton = localFont({ src: './fonts/Anton-Regular.woff', variable: '--f-judul', display: 'swap' });
const park = localFont({
  src: [
    { path: './fonts/NationalPark-Regular.woff', weight: '400' },
    { path: './fonts/NationalPark-Bold.woff', weight: '700' },
  ],
  variable: '--f-teks',
  display: 'swap',
});

export const metadata = {
  title: 'Chrisman Butar-Butar',
  description:
    'Portofolio Chrisman Butar-Butar, mahasiswa D3 Teknologi Informasi di Institut Teknologi Del. Aplikasi web dan AI yang bisa langsung dicoba.',
};

export const viewport = { themeColor: '#075365' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${anton.variable} ${park.variable}`}>
      <body><BahasaProvider>{children}</BahasaProvider></body>
    </html>
  );
}
