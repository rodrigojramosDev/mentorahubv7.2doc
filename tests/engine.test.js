import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { sha256, emitir, verificar, radar, avaliar, gerarQuestao } from '../gridmaster/engine/engine.js';
import { calibrar } from '../scripts/calibrate.mjs';
import { ehDemonstracao } from '../mutiroes/js/regras.js';

const raiz = new URL('../', import.meta.url);
const ler = (p) => readFileSync(new URL(p, raiz), 'utf8');
const { missoes } = JSON.parse(ler('data/gridmaster-missions.json'));

test('SHA-256 puro igual ao do Node', () => {
  for (const s of ['', 'abc', 'á'.repeat(200), 'x'.repeat(55), 'x'.repeat(64)]) assert.equal(sha256(s), createHash('sha256').update(s).digest('hex'));
});

test('mesma semente, mesma questão', () => {
  assert.deepEqual(gerarQuestao(missoes[0], 42), gerarQuestao(missoes[0], 42));
});

test('calibrador: 500 sementes por missão', () => assert.deepEqual(calibrar(missoes), []));

test('recibo verifica, rejeita alteração e alimenta o radar', () => {
  const linha = emitir({ missao: 'RJ-01', semente: 7, resultado: 'R', erros: ['mat.esqueceu_dias'], nonce: 'ab2c' });
  assert.match(linha, /^GM-[0-9A-Z]{4}-[0-9A-Z]{4}\|/);
  assert.equal(verificar(linha).missao, 'RJ-01');
  assert.equal(verificar(linha.replace('|R|', '|A|')), null);
  const r = radar(`${linha}\n${linha}\nlixo`);
  assert.deepEqual([r.validos, r.repetidos, r.invalidos, r.erros['mat.esqueceu_dias']], [1, 1, 1, 1]);
});

test('avaliador de expressões não executa código', () => {
  assert.equal(avaliar('ceil(a*1000/b)', { a: 5, b: 550 }), 10);
  for (const x of ['alert(1)', 'constructor', 'a.b', '1;2']) assert.throws(() => avaliar(x, {}));
});

test('dado de exemplo nunca habilita pagamento', () => {
  assert.equal(ehDemonstracao({ pix_chave: 'mentorahub@exemplo.com.br' }), true);
});

test('páginas: idioma, CSP, landmarks e nada inline', () => {
  for (const p of ['index.html', 'gridmaster/index.html', 'mutiroes/index.html', 'acs/index.html', 'biblioteca/index.html']) {
    const h = ler(p);
    for (const rx of [/<html lang="pt-BR">/, /Content-Security-Policy/, /<main id="conteudo">/, /class="skip"/]) assert.match(h, rx, p);
    assert.doesNotMatch(h, /\son\w+=|<style|style="/, p);
  }
});

test('nenhum innerHTML nos módulos e todo arquivo do cache existe', () => {
  for (const d of ['js/core', 'gridmaster/engine', 'gridmaster/app', 'mutiroes/js']) for (const f of readdirSync(new URL(d, raiz))) assert.doesNotMatch(ler(`${d}/${f}`), /\.(inner|outer)HTML|insertAdjacentHTML|eval\(/, f);
  for (const f of [...ler('sw.js').matchAll(/^\s+'([^']+)',?$/gm)].map((m) => m[1])) assert.ok(existsSync(new URL(f, raiz)), f);
});
