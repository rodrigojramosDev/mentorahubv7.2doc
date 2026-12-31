// SPDX-License-Identifier: MIT
// Recibo verificável: detecta digitação errada ou edição casual. NÃO é prova anticola:
// o código é público, então quem souber programar consegue forjar um recibo.
import { sha256 } from './sha256.js';

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const RESULTADOS = { A: 'autônomo', D: 'com dica', R: 'após erro' };

export function codigo(payload) {
  let bits = BigInt('0x' + sha256('mentorahub:' + payload).slice(0, 10));
  let s = '';
  for (let i = 0; i < 8; i++) { s = BASE32[Number(bits & 31n)] + s; bits >>= 5n; }
  return `GM-${s.slice(0, 4)}-${s.slice(4)}`;
}

/** nonce: 4 caracteres aleatórios, só para distinguir recibos iguais. Não identifica ninguém. */
export function emitir({ missao, semente, resultado, erros = [], nonce }) {
  const payload = ['1', missao, semente, resultado, [...new Set(erros)].sort().join('+') || '-', nonce].join('|');
  return `${codigo(payload)}|${payload}`;
}

export function verificar(linha) {
  const [cod, ...resto] = String(linha).trim().split('|');
  if (resto.length !== 6 || codigo(resto.join('|')) !== cod) return null;
  const [, missao, semente, resultado, erros] = resto;
  if (!RESULTADOS[resultado]) return null;
  return { codigo: cod, missao, semente: Number(semente), resultado, rotulo: RESULTADOS[resultado], erros: erros === '-' ? [] : erros.split('+') };
}

export function radar(texto) {
  const vistos = new Set();
  const r = { validos: 0, invalidos: 0, repetidos: 0, autonomo: 0, comDica: 0, aposErro: 0, erros: {}, missoes: {} };
  for (const linha of String(texto).split(/\r?\n/)) {
    if (!linha.trim()) continue;
    const v = verificar(linha);
    if (!v) { r.invalidos++; continue; }
    if (vistos.has(linha.trim())) { r.repetidos++; continue; }
    vistos.add(linha.trim());
    r.validos++;
    r[{ A: 'autonomo', D: 'comDica', R: 'aposErro' }[v.resultado]]++;
    r.missoes[v.missao] = (r.missoes[v.missao] || 0) + 1;
    for (const e of v.erros) r.erros[e] = (r.erros[e] || 0) + 1;
  }
  return r;
}
