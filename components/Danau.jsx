'use client';
import { useBahasa } from '@/components/Bahasa';

import { useCallback, useEffect, useRef, useState } from 'react';
import { profil } from '@/data/profil';
import PenghuniDanau from './PenghuniDanau';
import { aturAnimasi, buatPutaran, useAnimasi } from './gerak';
import { gerakkanPegas, lukisHuruf, susunHuruf } from './huruf';
import { jamToba, keCss, tulisJam, warnaLangit } from './langit';
import { MAKS_RIAK, fragment, vertex } from './shaderDanau';

const UFUK_Y = 0.43; // posisi garis air, dihitung dari bawah layar

function buatProgram(gl) {
  const program = gl.createProgram();
  for (const [jenis, sumber] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(jenis);
    gl.shaderSource(shader, sumber);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export default function Danau() {
  const { t } = useBahasa();

  const kanvasRef = useRef(null);
  const jamRef = useRef(9);
  const riakRef = useRef([]);
  const gambarRef = useRef(() => {});
  const suasana = useRef({ malam: 0, hujan: 0, inginHujan: 0, riak: null, sentuhHuruf: null });
  const animasi = useAnimasi();
  const [jam, setJam] = useState(9);
  const [hujan, setHujan] = useState(false);
  const [ikutJamAsli, setIkutJamAsli] = useState(true);
  const [tanpaWebgl, setTanpaWebgl] = useState(false);

  const pakaiJam = useCallback((nilai) => {
    const baru = ((nilai % 24) + 24) % 24;
    jamRef.current = baru;
    setJam(baru);
    const warna = warnaLangit(baru);
    suasana.current.malam = warna.malam;
    document.documentElement.style.setProperty('--air', keCss(warna.air));
    gambarRef.current();
  }, []);

  useEffect(() => {
    if (!ikutJamAsli) return undefined;
    pakaiJam(jamToba());
    const id = setInterval(() => pakaiJam(jamToba()), 30000);
    return () => clearInterval(id);
  }, [ikutJamAsli, pakaiJam]);

  useEffect(() => {
    suasana.current.inginHujan = hujan ? 1 : 0;
    if (hujan) document.documentElement.dataset.hujan = 'ya';
    else delete document.documentElement.dataset.hujan;
    gambarRef.current();
  }, [hujan]);

  useEffect(() => {
    const s = suasana.current;
    const kanvas = kanvasRef.current;
    const gl = kanvas.getContext('webgl', { antialias: false, alpha: false });
    const program = gl && buatProgram(gl);
    if (!program) {
      setTanpaWebgl(true);
      return undefined;
    }
    const diam = !animasi;
    const u = (nama) => gl.getUniformLocation(program, nama);
    const lokasi = Object.fromEntries(
      ['uUkuran', 'uWaktu', 'uUfukY', 'uMalam', 'uAtas', 'uUfuk', 'uBukit', 'uAir', 'uHuruf', 'uCahaya', 'uBenda', 'uRiak', 'uHujan'].map((n) => [n, u(n)]),
    );
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const mulai = performance.now();
    const detik = () => (performance.now() - mulai) / 1000;
    let kualitas = 1;
    let lambat = 0;
    let riakBerikut = 1.2;
    let hurufSiap = false;
    let susunan = [];
    const font = getComputedStyle(document.documentElement).getPropertyValue('--f-judul') || 'Impact';
    const kanvasHuruf = document.createElement('canvas');
    // Saat halaman dibuka, huruf muncul dari dalam air satu per satu.
    const pegas = [...'CHRISMAN'].map((_, i) => ({ turun: diam ? 0 : 1, laju: 0, tunda: diam ? 0 : 0.25 + i * 0.13 }));
    const tambahRiak = (x, y) => riakRef.current.push([x, y, detik()]);

    const unggahHuruf = () => {
      lukisHuruf(kanvasHuruf, susunan, pegas, font);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kanvasHuruf);
    };

    const gambar = () => {
      const w = warnaLangit(jamRef.current);
      gl.uniform2f(lokasi.uUkuran, kanvas.width, kanvas.height);
      gl.uniform1f(lokasi.uWaktu, diam ? 3 : detik());
      gl.uniform1f(lokasi.uUfukY, UFUK_Y);
      gl.uniform1f(lokasi.uMalam, w.malam);
      if (diam) s.hujan = s.inginHujan;
      gl.uniform1f(lokasi.uHujan, s.hujan);
      gl.uniform3fv(lokasi.uAtas, w.atas);
      gl.uniform3fv(lokasi.uUfuk, w.ufuk);
      gl.uniform3fv(lokasi.uBukit, w.bukit);
      gl.uniform3fv(lokasi.uAir, w.air);
      gl.uniform3fv(lokasi.uHuruf, w.huruf);
      gl.uniform3fv(lokasi.uCahaya, w.cahaya);
      gl.uniform2fv(lokasi.uBenda, w.benda);
      const riak = new Float32Array(MAKS_RIAK * 3).fill(-99);
      riakRef.current.slice(-MAKS_RIAK).forEach((r, i) => riak.set(r, i * 3));
      gl.uniform3fv(lokasi.uRiak, riak);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const putaran = buatPutaran((ms, jeda) => {
      const dt = Math.min(0.033, jeda / 1000);
      // Kalau perangkat kewalahan, resolusi air diturunkan bertahap sampai gerakannya lancar.
      // Jeda sangat panjang berarti tab sedang di latar belakang, bukan perangkat yang lambat.
      if (jeda < 250) lambat = jeda > 24 ? lambat + 1 : Math.max(0, lambat - 1);
      if (lambat > 24 && kualitas > 0.5) {
        kualitas *= 0.8;
        lambat = 0;
        ukur();
      }
      s.hujan += (s.inginHujan - s.hujan) * dt * 1.6;
      if (hurufSiap && gerakkanPegas(pegas, dt)) {
        pegas.forEach((p, i) => {
          if (p.sudahRiak || p.tunda > 0) return;
          p.sudahRiak = true;
          tambahRiak((susunan[i].x + susunan[i].lebar / 2) / kanvas.width, UFUK_Y * 0.9);
        });
        unggahHuruf();
      }
      if (detik() > riakBerikut) {
        riakRef.current.push([Math.random(), UFUK_Y * (0.35 + Math.random() * 0.55), detik()]);
        riakBerikut = detik() + 1.8 + Math.random() * 2;
      }
      riakRef.current = riakRef.current.slice(-MAKS_RIAK);
      gambar();
    });
    gambarRef.current = () => diam && gambar();
    s.riak = tambahRiak;
    s.sentuhHuruf = (x, y) => {
      const px = x * kanvas.width;
      const py = (1 - y) * kanvas.height;
      const i = susunan.findIndex((h) => px > h.x && px < h.x + h.lebar && py < h.kaki && py > h.kaki - h.tinggi);
      if (i < 0 || diam) return;
      // Huruf yang disentuh tenggelam, tetangganya ikut terayun.
      pegas.forEach((p, n) => { p.laju += [7.5, 2.2, 0.8][Math.abs(n - i)] ?? 0; });
      tambahRiak(x, UFUK_Y * 0.88);
    };

    const ukur = () => {
      const luas = kanvas.clientWidth * kanvas.clientHeight || 1;
      const skala = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.8e6 / luas)) * kualitas;
      kanvas.width = Math.max(2, Math.round(kanvas.clientWidth * skala));
      kanvas.height = Math.max(2, Math.round(kanvas.clientHeight * skala));
      gl.viewport(0, 0, kanvas.width, kanvas.height);
      kanvasHuruf.width = kanvas.width;
      kanvasHuruf.height = Math.round(kanvas.height * (1 - UFUK_Y));
      susunan = susunHuruf(kanvasHuruf.width, kanvasHuruf.height, font);
      unggahHuruf();
      gambar();
    };
    const pengamatUkuran = new ResizeObserver(ukur);
    pengamatUkuran.observe(kanvas);
    let dilepas = false;
    const siap = () => {
      if (dilepas) return;
      hurufSiap = true;
      ukur();
    };
    document.fonts.load(`200px ${font}`, 'CHRISMAN').then(siap, siap);
    const pengamatLayar = new IntersectionObserver(([e]) => {
      if (diam) gambar();
      else if (e.isIntersecting) putaran.mulai();
      else putaran.berhenti();
    });
    pengamatLayar.observe(kanvas);

    return () => {
      dilepas = true;
      putaran.berhenti();
      gambarRef.current = () => {};
      pengamatUkuran.disconnect();
      pengamatLayar.disconnect();
      gl.deleteProgram(program);
    };
  }, [animasi]);

  // Air: sentuhan membuat riak. Langit: geser memutar waktu, ketuk huruf untuk menenggelamkannya.
  const geserRef = useRef(null);
  const posisi = (e) => {
    const k = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - k.left) / k.width, 1 - (e.clientY - k.top) / k.height];
  };
  const tekan = (e) => {
    const [x, y] = posisi(e);
    if (y > UFUK_Y) {
      geserRef.current = { x, jam: jamRef.current, digeser: false };
      if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      suasana.current.riak?.(x, y);
    }
  };
  const riakTerakhir = useRef(0);
  const gerak = (e) => {
    const [x, y] = posisi(e);
    if (geserRef.current) {
      if (Math.abs(x - geserRef.current.x) * innerWidth > 6) geserRef.current.digeser = true;
      if (!geserRef.current.digeser) return;
      setIkutJamAsli(false);
      pakaiJam(geserRef.current.jam + (x - geserRef.current.x) * 13.6);
    } else if (y < UFUK_Y && e.timeStamp - riakTerakhir.current > 170) {
      riakTerakhir.current = e.timeStamp;
      suasana.current.riak?.(x, y);
    }
  };
  const lepas = (e) => {
    if (e.type === 'pointerup' && geserRef.current && !geserRef.current.digeser) suasana.current.sentuhHuruf?.(...posisi(e));
    geserRef.current = null;
  };

  return (
    <header className="danau" id="atas">
      <canvas
        ref={kanvasRef}
        aria-hidden="true"
        onPointerDown={tekan}
        onPointerMove={gerak}
        onPointerUp={lepas}
        onPointerCancel={lepas}
      />
      <PenghuniDanau ufukY={UFUK_Y} suasana={suasana} />
      <div className="danau-isi">
        <h1 className={tanpaWebgl ? 'nama-cadangan' : 'hanya-pembaca'}>{profil.nama}</h1>
        <p className="danau-kalimat">{t("Saya Chrisman Butar-Butar, mahasiswa D3 Institut Teknologi Del di tepi Danau Toba dan pemegang AWS Certified Developer. Aplikasi web dan AI buatan saya bisa Anda mainkan di bawah permukaan ini.")}</p>
        <div className="danau-tombol">
          <a className="tombol" href="#proyek">{t("Menyelam ke proyek")}</a>
          {!animasi && <button type="button" className="tombol tombol-hidup" onClick={() => aturAnimasi(true)}>{t("Hidupkan danau")}</button>}
        </div>
        <div className="waktu">
          <label htmlFor="jam">{t("Di Toba pukul ")}{tulisJam(jam)}</label>
          <input
            id="jam"
            type="range"
            min="0"
            max="23.75"
            step="0.25"
            value={Math.min(jam, 23.75)}
            aria-valuetext={`Pukul ${tulisJam(jam)}`}
            onChange={(e) => {
              setIkutJamAsli(false);
              pakaiJam(Number(e.target.value));
            }}
          />
          <div className="waktu-tombol">
            <button type="button" aria-pressed={hujan} onClick={() => setHujan(!hujan)}>{hujan ? t("Hentikan hujan") : t("Turunkan hujan")}</button>
            {!ikutJamAsli && <button type="button" onClick={() => setIkutJamAsli(true)}>{t("Jam sekarang")}</button>}
          </div>
        </div>
      </div>
    </header>
  );
}
