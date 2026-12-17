// Shader danau: langit, bukit, dan huruf digambar sekali, lalu dipantulkan ke air yang beriak.
export const MAKS_RIAK = 12;

export const vertex = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

export const fragment = `
precision highp float;
uniform vec2 uUkuran; uniform float uWaktu; uniform float uUfukY; uniform float uMalam; uniform float uHujan;
uniform vec3 uAtas, uUfuk, uBukit, uAir, uHuruf, uCahaya;
uniform vec2 uBenda; uniform sampler2D uTeks; uniform vec3 uRiak[${MAKS_RIAK}];

float acak(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float bising(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(acak(i), acak(i + vec2(1,0)), f.x), mix(acak(i + vec2(0,1)), acak(i + vec2(1,1)), f.x), f.y);
}
float awan(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 3; i++){ s += a * bising(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
float punggung(float x, float s){ return .58 * bising(vec2(x, s)) + .28 * bising(vec2(x * 2.7, s + 4.)) + .14 * bising(vec2(x * 7.3, s + 8.)) + .06 * bising(vec2(x * 19., s)); }

vec3 pemandangan(vec2 uv){
  float rasio = uUkuran.x / uUkuran.y;
  float t = clamp((uv.y - uUfukY) / (1. - uUfukY), 0., 1.);
  float x = uv.x * rasio;
  vec3 c = mix(uUfuk, uAtas, pow(t, .62));
  vec3 mendung = mix(vec3(.55, .64, .70), vec3(.07, .10, .18), uMalam) * mix(1., .62, t);
  c = mix(c, mendung, uHujan * .8);

  if(uMalam > .01){
  vec2 k = vec2(x * 9., uv.y * 9.) * 9.;
  float bintang = step(.975, acak(floor(k))) * smoothstep(.32, .0, length(fract(k) - .5));
  c += bintang * uMalam * smoothstep(.1, .5, t) * (.6 + .4 * sin(uWaktu * 1.7 + acak(floor(k)) * 40.));
  }

  vec2 d = (vec2(uv.x, t * (1. - uUfukY)) - vec2(uBenda.x, uBenda.y * (1. - uUfukY) * .86)) * vec2(rasio, 1.);
  float r = length(d);
  c += uCahaya * (exp(-r * 6.) * .5 + exp(-r * 22.) * .5) * mix(1., .55, uMalam) * (1. - uHujan * .85);

  float a = smoothstep(.45, .77, awan(vec2(x * 1.5 - uWaktu * .012, t * 5.5 + 2.)));
  c = mix(c, mix(uUfuk, vec3(1.), .55 * (1. - uMalam)), a * .6 * smoothstep(.04, .4, t) * mix(1., .25, uMalam) * (1. - uHujan * .7));
  c = mix(c, mix(uCahaya, vec3(1.), .5), smoothstep(.048, .045, r) * (1. - uHujan));

  c = mix(c, mix(uUfuk, uBukit, .38), smoothstep(.003, 0., t - (.07 + .40 * punggung(x * 1.5, 1.))));
  c = mix(c, mix(uUfuk, uBukit, .66), smoothstep(.003, 0., t - (.02 + .30 * punggung(x * 2.1 + 5., 9.))));
  c = mix(c, uBukit, smoothstep(.003, 0., t - (.0 + .15 * punggung(x * 2.9 + 2., 17.))));

  vec2 ke = normalize(vec2((uBenda.x - uv.x) * rasio, uBenda.y - t) + .0001) * .0045;
  float huruf = texture2D(uTeks, vec2(uv.x, t)).a;
  float sisi = huruf * (1. - texture2D(uTeks, vec2(uv.x, t) + vec2(ke.x / rasio, ke.y)).a);
  vec3 isi = uHuruf * mix(.88, 1.03, smoothstep(0., .55, t)) + uCahaya * sisi * .55;
  c = mix(c, isi, huruf);
  return mix(c, uUfuk, .45 * exp(-t * 42.));
}

vec2 bidang(vec2 uv, out float z){
  z = .16 / (uUfukY - uv.y + .02);
  return vec2((uv.x - .5) * (uUkuran.x / uUkuran.y) * z * 5., z * 4.);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uUkuran;
  if(uv.y >= uUfukY){ gl_FragColor = vec4(pemandangan(uv), 1.); return; }

  float z; vec2 P = bidang(uv, z);
  float dalam = uUfukY - uv.y;
  vec2 l = vec2(
    bising(P * 1.7 + vec2(uWaktu * .35, uWaktu * .5)) - .5,
    bising(P * vec2(1.1, 2.6) - vec2(uWaktu * .25, uWaktu * .7)) - .5);
  l += .5 * vec2(bising(P * 4.3 + uWaktu * .6) - .5, bising(P * 4.9 - uWaktu * .8) - .5);

  float puncak = 0.;
  for(int i = 0; i < ${MAKS_RIAK}; i++){
    float umur = uWaktu - uRiak[i].z;
    if(umur < 0. || umur > 5.) continue;
    float zr; vec2 R = P - bidang(uRiak[i].xy, zr);
    float jarak = length(R), muka = jarak - umur * 1.5;
    float g = sin(muka * 9.) * exp(-muka * muka * 2.2) * exp(-umur * .75);
    l += R / (jarak + .05) * g * 1.5;
    puncak += max(0., g) * .3;
  }

  // Lingkaran tetes hujan: setiap petak air punya waktu jatuhnya sendiri.
  if(uHujan > .01) for(int i = 0; i < 3; i++){
    vec2 q = P * vec2(1.5, 2.1) + float(i) * vec2(3.7, 1.9);
    vec2 petak = floor(q);
    float n = uWaktu * 1.1 + acak(petak + float(i)) * 9.;
    vec2 R = fract(q) - .5 - (vec2(acak(petak + floor(n)), acak(petak - floor(n))) - .5) * .5;
    float muka = length(R) - fract(n) * .32;
    float g = sin(muka * 60.) * exp(-muka * muka * 500.) * (1. - fract(n)) * uHujan;
    l += R / (length(R) + .02) * g * .9;
    puncak += max(0., g) * .45;
  }

  vec2 geser = l * vec2(.012 + .10 * dalam, .02 + .20 * dalam);
  vec3 pantul = pemandangan(vec2(uv.x + geser.x, max(uUfukY + .001, uUfukY + dalam + geser.y)));
  float turun = smoothstep(.0, uUfukY, dalam);
  vec3 c = mix(uAir, pantul * .9, .86 * (1. - smoothstep(.1, .92, turun)));
  float jalur = exp(-pow((uv.x - uBenda.x) * (uUkuran.x / uUkuran.y) * 4.5, 2.));
  c += uCahaya * smoothstep(.3, .62, l.y + l.x * .4) * (jalur * .8 * (1. - uHujan) + .05) * (1. - turun);
  c += uCahaya * puncak * .55 * (1. - smoothstep(.7, 1., turun));
  gl_FragColor = vec4(mix(c, uAir, smoothstep(.86, 1., turun)), 1.);
}`;
