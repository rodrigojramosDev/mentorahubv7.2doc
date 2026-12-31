// SPDX-License-Identifier: MIT
// Gera uma questão determinística a partir de (missão, semente). Sem DOM, sem sorteio global.
import { avaliar } from './expr.js';
import { sha256 } from './sha256.js';
import { simular } from './solar.js';

export const SEMENTES = 500;

function aleatorio(chave) {
  let a = parseInt(sha256(chave).slice(0, 8), 16);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const embaralhar = (lista, rnd) => {
  const l = lista.slice();
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};

export const formatar = (n, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

export function gerarQuestao(missao, semente) {
  const rnd = aleatorio(`${missao.id}@${missao.version}#${semente}`);
  const vars = {};
  for (const [nome, p] of Object.entries(missao.parametros || {})) {
    const passos = Math.round((p.max - p.min) / p.passo);
    vars[nome] = Number((p.min + Math.floor(rnd() * (passos + 1)) * p.passo).toFixed(4));
  }
  if (missao.solar) {
    const s = simular({ ...missao.solar, ...vars });
    for (const [k, v] of Object.entries(missao.solar)) if (typeof v === 'number' && !(k in vars)) vars[k] = v;
    Object.assign(vars, { gpoa: s.gpoa, pr: s.pr, geracaoMensal: s.geracaoMensal, aproveitamento: s.aproveitamento * 100 });
  }
  const casas = missao.casas ?? 0;
  const correta = avaliar(missao.calculo, vars);
  const opcoes = [{ valor: correta, texto: formatar(correta, casas), erro: null }];
  for (const d of missao.distratores) {
    const valor = avaliar(d.calculo, vars);
    opcoes.push({ valor, texto: formatar(valor, casas), erro: d.erro });
  }
  const enunciado = missao.enunciado.replace(/\{(\w+)(?::(\d))?\}/g, (_, n, c) => formatar(vars[n], c === undefined ? casasDe(vars[n]) : Number(c)));
  return {
    missao: missao.id,
    semente,
    enunciado,
    unidade: missao.unidade,
    correta,
    opcoes: embaralhar(opcoes, rnd),
    seguranca: embaralhar(missao.seguranca.opcoes, rnd)
  };
}

const casasDe = (n) => Math.min(2, (String(n).split('.')[1] || '').length);
