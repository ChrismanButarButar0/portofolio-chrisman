// Huruf nama yang berdiri di air. Setiap huruf punya pegas sendiri, jadi bisa muncul, tenggelam, dan kembali.
export function susunHuruf(lebar, tinggi, font) {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `200px ${font}`;
  const baris = lebar < tinggi * 1.25 ? ['CHRIS', 'MAN'] : ['CHRISMAN'];
  const batasTinggi = (tinggi * (baris.length === 1 ? 0.74 : 0.8)) / baris.length;
  const susunan = [];
  let kaki = tinggi + 1;
  // Disusun dari baris terbawah, karena kaki baris itu yang menyentuh air.
  for (const kata of baris.reverse()) {
    const ukur = c.measureText(kata);
    const lebarKata = ukur.actualBoundingBoxLeft + ukur.actualBoundingBoxRight;
    const penuh = (lebar * 0.9) / lebarKata;
    const skalaY = Math.min(penuh, batasTinggi / ukur.actualBoundingBoxAscent);
    const skalaX = Math.min(penuh, skalaY * 1.3);
    const kiri = (lebar - lebarKata * skalaX) / 2 + ukur.actualBoundingBoxLeft * skalaX;
    const tinggiHuruf = ukur.actualBoundingBoxAscent * skalaY;
    const barisIni = [...kata].map((huruf, i) => ({
      huruf, kaki, skalaX, skalaY,
      x: kiri + c.measureText(kata.slice(0, i)).width * skalaX,
      lebar: c.measureText(huruf).width * skalaX,
      tinggi: tinggiHuruf,
      dalam: tinggi - kaki + tinggiHuruf + 4, // jarak sampai huruf tenggelam penuh
    }));
    susunan.unshift(...barisIni);
    kaki -= tinggiHuruf + tinggi * 0.025;
  }
  return susunan;
}

export function lukisHuruf(kanvas, susunan, pegas, font) {
  const c = kanvas.getContext('2d');
  c.clearRect(0, 0, kanvas.width, kanvas.height);
  c.fillStyle = '#fff';
  c.font = `200px ${font}`;
  susunan.forEach((h, i) => {
    c.setTransform(h.skalaX, 0, 0, h.skalaY, h.x, h.kaki + pegas[i].turun * h.dalam);
    c.fillText(h.huruf, 0, 0);
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
}

// turun: 0 berarti berdiri penuh, 1 berarti tenggelam. Mengembalikan true selama masih bergerak.
export function gerakkanPegas(pegas, dt) {
  let bergerak = false;
  for (const p of pegas) {
    if (p.tunda > 0) {
      p.tunda -= dt;
      bergerak = true;
      continue;
    }
    if (p.turun === 0 && p.laju === 0) continue;
    p.laju += (-34 * p.turun - 6.5 * p.laju) * dt;
    p.turun += p.laju * dt;
    if (p.turun < 0) {
      p.turun = 0;
      p.laju = Math.abs(p.laju) > 0.25 ? -p.laju * 0.45 : 0;
    }
    if (p.turun < 0.0008 && Math.abs(p.laju) < 0.01) p.turun = p.laju = 0;
    bergerak = true;
  }
  return bergerak;
}
