// Foto terurai jadi debu: tiap butir adalah potongan kecil dari fotonya sendiri, lalu butir-butir itu menyusun dua kursor besar
// yang sesudahnya menarik tirai (transisi.js).
// Digambar WebGL dan hanya bergantung pada kemajuan gulir, jadi saat digulir naik butirannya menyatu lagi persis seperti semula.
import { buatDebuRingan } from './debuRingan';

const VS = `
precision highp float;
attribute vec4 a;
attribute vec2 b;
attribute vec3 c; // warna kursor di tujuannya
uniform vec2 kanvas, awal, foto;
uniform float t, sel, akhir;
varying vec2 uv;
varying vec3 warna;
varying float lepas, jadi;
void main() {
  vec2 n = a.xy / foto;
  float gelombang = .5 + .25 * sin(a.x * .021 + a.y * .013) + .25 * sin(a.y * .034 - a.x * .017);
  // terurai dari atas ke bawah, dengan tepi yang tidak rata
  float mulai = (n.y * .6 + gelombang * .2 + a.z * .2) * .5;
  float k = clamp((t - mulai) / .48, 0., 1.);
  float e = k * k * (3. - 2. * k);
  vec2 asal = awal + a.xy + sel * .5;
  float h = kanvas.y;
  // melayang sedikit ke samping di tengah jalan, tanpa berputar
  vec2 layang = vec2((a.z - .5) * .5 + sin(a.y * .006 + a.w * 2.) * .1, (a.w - .5) * .16) * h * sin(3.14159 * e) * .55;
  vec2 p = mix(asal, b, e) + layang;
  lepas = smoothstep(0., .15, k);
  jadi = smoothstep(.35, .85, k);
  warna = c;
  uv = n;
  gl_PointSize = mix(sel, mix(sel * .75, akhir, smoothstep(.3, .9, k)), lepas);
  gl_Position = vec4(p.x / kanvas.x * 2. - 1., 1. - p.y / kanvas.y * 2., 0., 1.);
}`;
const FS = `
precision mediump float;
uniform sampler2D gambar;
uniform vec2 butir;
varying vec2 uv;
varying vec3 warna;
varying float lepas, jadi;
void main() {
  // butir yang sudah lepas jadi bulat; yang belum tetap kotak penuh supaya fotonya utuh
  if (lepas > .5 && distance(gl_PointCoord, vec2(.5)) > .5) discard;
  gl_FragColor = mix(texture2D(gambar, uv + gl_PointCoord * butir), vec4(warna, 1.), jadi);
}`;

// titik-titik yang mengisi kedua kursor: [x, y, merah, hijau, biru], letaknya dalam piksel kanvas, dari kiri ke kanan
function titikKursor(kursor, d) {
  const isi = [];
  kursor.forEach(({ svg, x, y, w }) => {
    const c = document.createElement('canvas'),
      g = c.getContext('2d', { willReadFrequently: true }),
      garis = svg.querySelector('path'),
      k = (w / 20) * d; // gambarnya selebar 20 satuan
    c.width = Math.ceil(20 * k);
    c.height = Math.ceil(22 * k);
    g.scale(k, k);
    const bentuk = new Path2D(garis.getAttribute('d'));
    g.fillStyle = garis.getAttribute('fill');
    g.strokeStyle = garis.getAttribute('stroke');
    g.lineWidth = 1.5;
    g.fill(bentuk);
    g.stroke(bentuk);
    const px = g.getImageData(0, 0, c.width, c.height).data,
      jarak = Math.max(1, Math.round(1.4 * d));
    for (let i = 0; i < c.width; i += jarak)
      for (let j = 0; j < c.height; j += jarak) {
        const n = (j * c.width + i) * 4;
        if (px[n + 3] > 200) isi.push([x * d + i, y * d + j, px[n] / 255, px[n + 1] / 255, px[n + 2] / 255]);
      }
  });
  return isi;
}

export function buatDebu(kanvas) {
  // cadangan tanpa WebGL (debuRingan.js); kanvas yang pernah dipakai WebGL tidak bisa dipakai lagi untuk cara lain
  const cadangan = kanvas.cloneNode();
  kanvas.after(cadangan);
  let gl,
    U,
    P,
    butiran,
    potret,
    uk,
    kunci = '',
    terakhir, // isi ukur() yang terakhir, untuk disusun ulang
    kasar = 1, // butirnya dibesarkan (jadi lebih sedikit) kalau perangkatnya kewalahan
    lama = 0,
    n = 0,
    dihitung = false;
  const siapkan = () => {
    if (gl !== undefined) return;
    gl = kanvas.getContext('webgl', { premultipliedAlpha: true, antialias: false }) || null;
    if (gl?.isContextLost()) gl = null;
    if (!gl) return;
    P = gl.createProgram();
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
    U = Object.fromEntries(
      ['kanvas', 'awal', 'foto', 't', 'sel', 'akhir', 'butir'].map((u) => [u, gl.getUniformLocation(P, u)]),
    );
    butiran = gl.createBuffer();
    potret = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, potret);
    [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ].forEach((x) => gl.texParameteri(gl.TEXTURE_2D, ...x));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  const pakaiButiran = () => {
    gl.useProgram(P);
    gl.bindTexture(gl.TEXTURE_2D, potret);
    gl.bindBuffer(gl.ARRAY_BUFFER, butiran);
    [
      ['a', 4, 0],
      ['b', 2, 16],
      ['c', 3, 24],
    ].forEach(([nama, banyak, geser]) => {
      const l = gl.getAttribLocation(P, nama);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, banyak, gl.FLOAT, false, 36, geser);
    });
  };
  // HP mengambil kembali memori grafis saat pengunjung pindah aplikasi; debunya disusun ulang begitu ia kembali
  kanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    gl = null;
    susunUlang(false);
  });
  kanvas.addEventListener('webglcontextrestored', () => susunUlang());
  const susunUlang = (cobaLagi = true) => {
    if (!gl && cobaLagi) gl = undefined;
    kunci = '';
    if (terakhir) ukur(...terakhir);
  };

  // img: fotonya, kotak: letaknya di panggung (px CSS), w dan h: ukuran panggung, kursor: [{ svg, x, y, w }], letak dan lebar kedua kursor yang disusun butirannya
  const ukur = (img, kotak, w, h, hp, kursor) => {
    // fotonya belum termuat: transisi.js mengukur lagi begitu sudah
    if (!img.complete || !img.naturalWidth || !kotak.h) return;
    terakhir = [img, kotak, w, h, hp, kursor];
    siapkan();
    const d = gl ? Math.min(devicePixelRatio || 1, hp ? 1.5 : 2) : 1,
      baru = [
        img.currentSrc,
        w,
        h,
        d,
        kotak.x,
        kotak.y,
        kotak.w,
        ...kursor.flatMap((k) => [k.x, k.y, k.w]),
      ].map((v) => (v.toFixed ? v.toFixed(1) : v));
    if (kunci === baru.join()) return;
    const tuju = titikKursor(kursor, d);
    if (!tuju.length) return;
    kunci = baru.join();
    const sel = Math.round((hp ? 4 : 3) * d * kasar),
      x0 = Math.max(0, Math.floor(kotak.x * d)),
      y0 = Math.max(0, Math.floor(kotak.y * d)),
      x1 = Math.min(w * d, (kotak.x + kotak.w) * d),
      y1 = Math.min(h * d, (kotak.y + kotak.h) * d),
      kolom = Math.ceil((x1 - x0) / sel),
      baris = Math.ceil((y1 - y0) / sel),
      c = document.createElement('canvas');
    c.width = kolom * sel;
    c.height = baris * sel;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, kotak.x * d - x0, kotak.y * d - y0, kotak.w * d, kotak.h * d);
    const foto = g.getImageData(0, 0, c.width, c.height),
      px = foto.data,
      butir = [];
    // hanya sel yang ada fotonya yang jadi butir
    const ada = (x, y) => {
      for (let j = 0; j < sel; j += 2)
        for (let i = 0; i < sel; i += 2) if (px[((y + j) * c.width + x + i) * 4 + 3] > 8) return true;
      return false;
    };
    for (let j = 0; j < baris; j++)
      for (let i = 0; i < kolom; i++)
        if (ada(i * sel, j * sel)) {
          butir.push([i * sel, j * sel, Math.random(), Math.random()]);
        }
    // butir di kiri foto menuju kursor kiri, jadi lintasannya tidak saling silang
    const urut = butir
        .map((b) => [b[0] + b[2] * c.width * 0.12, b])
        .sort((a, b) => a[0] - b[0])
        .map((b) => b[1]),
      isi = urut.flatMap((b, i) => [...b, ...tuju[Math.floor((i / urut.length) * tuju.length)]]);
    const akhir = Math.max(1.6, 1.9 * d) * Math.sqrt(kasar);
    if (!gl) {
      cadangan.width = Math.round(w * d);
      cadangan.height = Math.round(h * d);
      uk = { gambar: buatDebuRingan(cadangan, { isi: new Float32Array(isi), foto, x0, y0, sel, akhir }) };
      return;
    }
    kanvas.width = Math.round(w * d);
    kanvas.height = Math.round(h * d);
    gl.viewport(0, 0, kanvas.width, kanvas.height);
    pakaiButiran();
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(isi), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.uniform2f(U.kanvas, kanvas.width, kanvas.height);
    gl.uniform2f(U.awal, x0, y0);
    gl.uniform2f(U.foto, c.width, c.height);
    gl.uniform2f(U.butir, sel / c.width, sel / c.height);
    gl.uniform1f(U.sel, sel);
    gl.uniform1f(U.akhir, akhir);
    uk = { jumlah: urut.length };
  };

  // t: kemajuan debunya. Mengembalikan false kalau fotonya sendiri belum termuat.
  const gambar = (t) => {
    const jalan = t > 0 && t < 1;
    kanvas.style.visibility = jalan && uk && !uk.gambar ? 'visible' : 'hidden';
    cadangan.style.visibility = jalan && uk?.gambar ? 'visible' : 'hidden';
    if (!jalan) {
      if (n > 20 && lama / n > 34 && kasar < 2) {
        kasar *= 1.4;
        susunUlang();
      }
      lama = n = 0;
      return !!uk;
    }
    if (!uk) return false;
    // lama satu frame sesudah menggambar; jeda antar guliran jari tidak ikut dihitung
    if (!dihitung) {
      dihitung = true;
      const mulai = performance.now();
      requestAnimationFrame(() => {
        dihitung = false;
        const ms = performance.now() - mulai;
        if (ms < 200) {
          lama += ms;
          n++;
        }
      });
    }
    if (uk.gambar) {
      uk.gambar(t);
      return true;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    pakaiButiran();
    gl.uniform1f(U.t, t);
    gl.drawArrays(gl.POINTS, 0, uk.jumlah);
    return true;
  };
  return { ukur, gambar };
}
