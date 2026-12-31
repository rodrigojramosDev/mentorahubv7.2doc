// SPDX-License-Identifier: MIT
// SHA-256 síncrono puro (FIPS 180-4), sem dependências.
const K = [];
const H0 = [];
for (let n = 2, c = 0; c < 64; n++) {
  let primo = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) { primo = false; break; }
  if (!primo) continue;
  if (c < 8) H0.push(((n ** 0.5 % 1) * 2 ** 32) >>> 0);
  K.push(((Math.cbrt(n) % 1) * 2 ** 32) >>> 0);
  c++;
}
const rot = (x, n) => (x >>> n) | (x << (32 - n));

export function sha256(texto) {
  const dados = new TextEncoder().encode(texto);
  const total = (((dados.length + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(total);
  buf.set(dados);
  buf[dados.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 4, (dados.length * 8) >>> 0);
  view.setUint32(total - 8, Math.floor(dados.length / 0x20000000));
  const H = H0.slice();
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = view.getUint32(off + i * 4);
      else {
        const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = w[i - 16] + s0 + w[i - 7] + s1;
      }
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}
