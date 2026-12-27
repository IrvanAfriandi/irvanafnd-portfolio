// Layar merah transisi sebagai tirai kain. Awalnya terbentang rata; begitu dicubit dan ditarik dua kursor, kerutannya
// menjalar dari kedua titik cubitan sampai seluruh kain berlipat tegak. Saat diangkat, kainnya mengumpul di dua titik yang dipegang kursor. Digambar WebGL; kalau tidak ada, transisi.js memakai merah polos.
import { modeHp } from './alat';

const VS = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`;
const FS = `
precision highp float;
uniform vec2 layar;  // piksel CSS
uniform float tinggi; // tinggi kanvas; lebih pendek dari layar untuk tepi tirai di About
uniform float skala, naik, jadi, waktu, dasar, ayun, lipat;
uniform vec2 pegang; // letak x kedua kursor
uniform vec2 geser;  // sejauh apa kain di tiap pegangan masih akan ditarik, piksel
uniform float genggam, cubit; // tinggi titik cubitan, dan kuatnya tarikan di sana

float bukit(float x, float lebar) { return exp(-x * x / (lebar * lebar)); }
float dekat(float x) { return max(bukit(x - pegang.x, layar.x * .13), bukit(x - pegang.y, layar.x * .13)); }
// tepi bawah: melendut di antara dua pegangan
float tepi(float x) { return dasar + ayun * (1. - dekat(x)); }

// tinggi permukaan kain: 1 = punggung lipatan, 0 = lekukan terdalam
float kain(vec2 p, float bawah) {
  float turun = clamp(p.y / layar.y, 0., 1.);
  // kain di sekitar cubitan ikut terbawa kursornya
  vec2 g = (p.xx - pegang) / (layar.x * .22);
  float x = p.x - dot(geser, exp(-g * g));
  float s = x / layar.x * lipat;
  s += sin(waktu * .8 + p.x / layar.x * 5. + turun * 2.) * .1 * turun * turun;
  // kain tertarik ke arah pegangan, makin kuat makin dekat ke tepi bawah
  float kumpul = naik * exp(-max(0., bawah - p.y) / (layar.y * .3));
  vec2 d = (p.xx - pegang) / (layar.x * .1);
  s += kumpul * 1.1 * (d.x * exp(-d.x * d.x * .5) + d.y * exp(-d.y * d.y * .5));
  // selama dicubit, lipatannya merapat ke titik cubitan dan mengembang ke atas dan ke bawahnya
  float rapat = cubit * exp(-abs(p.y - genggam) / (layar.y * .26));
  s += rapat * lipat * .1 * (d.x * exp(-d.x * d.x * .5) + d.y * exp(-d.y * d.y * .5));
  // lebar lipatannya tidak seragam
  float u = s + .33 * sin(s * 1.7 + .6) + .21 * sin(s * .73 + 2.);
  float h = .5 + .5 * sin(u * 6.2832);
  h = mix(h, smoothstep(0., 1., h), .55);
  h += .16 * sin(u * 12.566 + 1.3 + turun * .8) * (.45 + .55 * turun);
  // kerutan melintang yang ikut melendut
  float k = max(0., bawah - p.y) / (layar.y * .085);
  h += kumpul * .3 * sin(k * 6.2832 / (1. + k * .22)) * (1. - dekat(p.x)) * exp(-k * .4);
  return h;
}
// sejauh mana kerutannya sudah menjalar dari cubitan terdekat: 0 = masih rata, 1 = berlipat penuh
float jalar(vec2 p) {
  vec2 dx = (p.xx - pegang) / (layar.x * .5);
  float dy = (p.y - genggam) / layar.y * .8;
  vec2 r = sqrt(dx * dx + vec2(dy * dy));
  // tepi rambatannya lebar dan menyatu di tengah, jadi tidak ada batas yang kelihatan
  vec2 a = smoothstep(0., 1., (jadi * 2.45 - r) / 1.25);
  return 1. - (1. - a.x) * (1. - a.y);
}
// kerut tegang yang memancar dari satu cubitan
float pancar(vec2 p, float gx, float benih) {
  vec2 d = p - vec2(gx, genggam);
  float r = length(d) / layar.y, sudut = atan(d.y, d.x);
  float g = sin(sudut * 9. + benih + sin(sudut * 4. + benih) * 1.2) + .5 * sin(sudut * 17. + benih * 2.);
  return g * smoothstep(.0, .05, r) * exp(-r * 5.5);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, tinggi * skala - gl_FragCoord.y) / skala;
  float wujud = jalar(p);
  float b0 = tepi(p.x);
  // kainnya sendiri ikut naik, bukan cuma terpotong
  vec2 q = vec2(p.x, p.y + (layar.y - b0) * .35);
  float t = kain(q, b0 + (layar.y - b0) * .35);
  float b = b0 + (t - .5) * 22. * wujud;
  // bayangan jatuh ke halaman di bawahnya
  if (p.y > b) {
    float j = clamp(1. - (p.y - b) / 70., 0., 1.);
    gl_FragColor = vec4(0., 0., 0., j * j * .22 * wujud);
    return;
  }
  float e = layar.x / lipat * .06;
  float miring = (kain(q + vec2(e, 0.), b0 + (layar.y - b0) * .35) - kain(q - vec2(e, 0.), b0 + (layar.y - b0) * .35)) * 1.25;
  float terang = .8 + .22 * t - miring * .34;
  terang *= mix(.66, 1., smoothstep(-.1, .55, t));   // lekukan lebih gelap
  terang *= mix(.86, 1.03, smoothstep(0., layar.y * .35, p.y)); // sedikit teduh di atas
  // keliman
  float k = b - p.y;
  terang *= 1. - .2 * smoothstep(2., 0., abs(k - 20.)) - .12 * smoothstep(5., 0., k);
  // kerutnya melunak begitu lipatan besarnya terbentuk
  if (cubit > 0.) terang += cubit * .13 * (pancar(p, pegang.x, .7) + pancar(p, pegang.y, 3.1));
  vec3 merah = vec3(.863, .149, .149);
  vec3 warna = merah * terang + vec3(1., .55, .5) * pow(clamp(t * .75 - miring * .8, 0., 1.), 5.) * .2;
  float butir = fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453) - .5;
  warna += butir * .012;
  gl_FragColor = vec4(mix(merah, warna, wujud), 1.);
}`;

export function buatKain(kanvas) {
  let gl,
    U,
    ukuran,
    mutu = 1, // diturunkan sendiri kalau perangkatnya kewalahan
    lambat = 0,
    lalu = 0;
  const siapkan = () => {
    gl = kanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const P = gl.createProgram();
    [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ].forEach(([jenis, isi]) => {
      const s = gl.createShader(jenis);
      gl.shaderSource(s, isi);
      gl.compileShader(s);
      gl.attachShader(P, s);
    });
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return (gl = null);
    gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(P, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {};
    [
      'layar',
      'tinggi',
      'skala',
      'naik',
      'jadi',
      'waktu',
      'dasar',
      'ayun',
      'lipat',
      'pegang',
      'geser',
      'genggam',
      'cubit',
    ].forEach((n) => {
      U[n] = gl.getUniformLocation(P, n);
    });
  };
  siapkan();
  kanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    gl = null;
  });
  kanvas.addEventListener('webglcontextrestored', () => {
    siapkan();
    if (ukuran) ukur(...ukuran);
  });
  /** w dan h: ukuran layar, tinggi: tinggi kanvasnya */
  const ukur = (w, h, tinggi = h) => {
    ukuran = [w, h, tinggi];
    if (!gl) return;
    // lipatan kain halus bentuknya, jadi cukup sekitar 1,6 juta piksel; di HP jauh lebih sedikit supaya lancar
    const skala = modeHp()
      ? (tinggi < 300 ? Math.min(devicePixelRatio || 1, 1.5) : 0.8) * mutu // tepi kecil di atas About boleh lebih tajam
      : Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.6e6 / (w * tinggi))) * mutu;
    kanvas.width = Math.round(w * skala);
    kanvas.height = Math.round(tinggi * skala);
    gl.viewport(0, 0, kanvas.width, kanvas.height);
    gl.uniform2f(U.layar, w, h);
    gl.uniform1f(U.tinggi, tinggi);
    gl.uniform1f(U.skala, kanvas.height / tinggi);
    gl.uniform1f(U.lipat, Math.max(5, Math.min(13, w / 112)));
  };
  /** Mengembalikan false kalau WebGL tidak ada. */
  const gambar = ({ wujud, naik, dasar, ayun, pegang, geser = [0, 0], genggam = ukuran[1], cubit = 0 }) => {
    if (!gl) return false;
    const kini = performance.now(),
      dt = kini - lalu;
    lalu = kini;
    // tepi kecil di atas About sengaja tidak digambar tiap frame, jadi jeda antar gambarnya bukan tanda kewalahan
    if (dt < 200 && ukuran[2] >= 300) lambat = Math.max(0, lambat + (dt > 21 ? 1 : -1));
    if (lambat > 14 && mutu > 0.4) {
      mutu *= 0.7;
      lambat = 0;
      ukur(...ukuran);
    }
    gl.uniform1f(U.jadi, wujud);
    gl.uniform1f(U.naik, naik);
    gl.uniform1f(U.dasar, dasar);
    gl.uniform1f(U.ayun, ayun);
    gl.uniform2f(U.pegang, ...pegang);
    gl.uniform2f(U.geser, ...geser);
    gl.uniform1f(U.genggam, genggam);
    gl.uniform1f(U.cubit, cubit);
    gl.uniform1f(U.waktu, (kini / 1000) % 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  };
  return { ukur, gambar };
}
