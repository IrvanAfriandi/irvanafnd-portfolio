// Foto terurai jadi debu: tiap butir adalah potongan kecil dari fotonya sendiri, tertiup ke arah huruf A lalu tersedot masuk.
// Digambar WebGL dan hanya bergantung pada kemajuan gulir, jadi saat digulir naik butirannya menyatu lagi persis seperti semula.
const VS = `
precision highp float;
attribute vec4 a;
uniform vec2 layar, awal, foto, tuju, badan;
uniform float t, sel, arah;
varying vec2 uv;
varying float lepas;
void main() {
  vec2 n = a.xy / foto;
  float sisi = clamp((a.x - badan.x) / (badan.y - badan.x), 0., 1.);
  float depan = arah > 0. ? 1. - sisi : sisi;
  float gelombang = .5 + .25 * sin(a.x * .021 + a.y * .013) + .25 * sin(a.y * .034 - a.x * .017);
  // sisi yang paling dekat huruf A terurai lebih dulu, dengan tepi yang tidak rata
  float mulai = (depan * .62 + n.y * .2 + gelombang * .1 + a.z * .08) * .62;
  float k = clamp((t - mulai) / (.32 + a.w * .06), 0., 1.);
  float h = layar.y;
  vec2 angin = vec2(arah, -.5) * pow(k, 1.5) * h * (.14 + .34 * a.z);
  vec2 pusar = vec2(sin(a.y * .009 + k * 5. + a.z * 3.), cos(a.x * .008 + k * 4. + a.w * 3.)) * k * h * .055;
  vec2 p = awal + a.xy + sel * .5 + angin + pusar;
  float sedot = smoothstep(.3, 1., k) * step(a.w, .78); // sebagian butir lolos dan hilang tertiup
  p = mix(p, tuju + (vec2(a.z, a.w) - .5) * h * .04, sedot * sedot);
  lepas = smoothstep(0., .18, k);
  uv = a.xy / foto;
  gl_PointSize = k >= 1. ? 0. : sel * mix(1., .42 + .75 * a.z, lepas) * (1. - smoothstep(.72, 1., k));
  gl_Position = k >= 1. ? vec4(2., 2., 0., 1.) : vec4(p.x / layar.x * 2. - 1., 1. - p.y / layar.y * 2., 0., 1.);
}`;
const FS = `
precision mediump float;
uniform sampler2D gambar;
uniform vec2 butir;
varying vec2 uv;
varying float lepas;
void main() {
  // butir yang sudah lepas jadi bulat; yang belum tetap kotak penuh supaya fotonya utuh
  if (lepas > .5 && distance(gl_PointCoord, vec2(.5)) > .5) discard;
  gl_FragColor = texture2D(gambar, uv + gl_PointCoord * butir);
}`;

export function buatDebu(kanvas) {
  let gl,
    U,
    uk,
    kunci = '',
    lambat = false,
    lama = 0,
    n = 0,
    akhir = 0;
  const siapkan = () => {
    if (gl !== undefined) return;
    gl = kanvas.getContext('webgl', { premultipliedAlpha: true, antialias: false }) || null;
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
    U = Object.fromEntries(
      ['layar', 'awal', 'foto', 'tuju', 'badan', 't', 'sel', 'arah', 'butir'].map((u) => [
        u,
        gl.getUniformLocation(P, u),
      ]),
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const a = gl.getAttribLocation(P, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ].forEach((x) => gl.texParameteri(gl.TEXTURE_2D, ...x));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  kanvas.addEventListener('webglcontextlost', () => {
    gl = null;
  });

  // img: fotonya, kotak: letaknya di panggung (px CSS), w dan h: ukuran panggung
  const ukur = (img, kotak, w, h, hp) => {
    const d = Math.min(devicePixelRatio || 1, 2),
      baru = [img.currentSrc, w, h, d, kotak.x, kotak.y, kotak.w].map((v) => (v.toFixed ? v.toFixed(1) : v));
    if (!img.complete || !img.naturalWidth || lambat || kunci === baru.join()) return;
    siapkan();
    if (!gl) return;
    kunci = baru.join();
    const sel = Math.round((hp ? 3.5 : 3) * d),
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
    const px = g.getImageData(0, 0, c.width, c.height).data,
      isi = [];
    let kiri = c.width,
      kanan = 0;
    // hanya sel yang ada fotonya yang jadi butir
    const ada = (x, y) => {
      for (let j = 0; j < sel; j += 2)
        for (let i = 0; i < sel; i += 2) if (px[((y + j) * c.width + x + i) * 4 + 3] > 8) return true;
      return false;
    };
    for (let j = 0; j < baris; j++)
      for (let i = 0; i < kolom; i++)
        if (ada(i * sel, j * sel)) {
          isi.push(i * sel, j * sel, Math.random(), Math.random());
          kiri = Math.min(kiri, i * sel);
          kanan = Math.max(kanan, (i + 1) * sel);
        }
    kanvas.width = Math.round(w * d);
    kanvas.height = Math.round(h * d);
    gl.viewport(0, 0, kanvas.width, kanvas.height);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(isi), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.uniform2f(U.layar, kanvas.width, kanvas.height);
    gl.uniform2f(U.awal, x0, y0);
    gl.uniform2f(U.foto, c.width, c.height);
    gl.uniform2f(U.badan, kiri, Math.max(kanan, kiri + 1));
    gl.uniform2f(U.butir, sel / c.width, sel / c.height);
    gl.uniform1f(U.sel, sel);
    uk = { d, jumlah: isi.length / 4, tengah: (x0 + (kiri + kanan) / 2) / d };
  };

  // Mengembalikan false kalau debunya tidak bisa dipakai; pemanggil cukup memudarkan fotonya.
  const gambar = (t, tuju) => {
    const jalan = t > 0 && t < 1;
    kanvas.style.visibility = jalan && gl && uk && !lambat ? 'visible' : 'hidden';
    if (!jalan) {
      // perangkat yang tersendat memakai versi memudar mulai putaran berikutnya
      if (n > 20 && lama / n > 45) lambat = true;
      lama = n = 0;
      return !!(gl && uk) && !lambat;
    }
    if (!gl || !uk || lambat) return false;
    const kini = performance.now(),
      beda = kini - akhir;
    akhir = kini;
    if (beda < 200) {
      lama += beda;
      n++;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, t);
    gl.uniform2f(U.tuju, tuju[0] * uk.d, tuju[1] * uk.d);
    gl.uniform1f(U.arah, tuju[0] >= uk.tengah ? 1 : -1);
    gl.drawArrays(gl.POINTS, 0, uk.jumlah);
    return true;
  };
  return { ukur, gambar };
}
