import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simular, gpoa } from '../gridmaster/engine/solar.js';

const { casos } = JSON.parse(readFileSync(new URL('../data/gridmaster-fixtures.json', import.meta.url)));
const perto = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${msg}: ${a} != ${b}`);

test(`paridade com a planilha em ${casos.length} cenários`, () => {
  for (const c of casos) {
    const r = simular(c.entrada);
    for (const [k, v] of Object.entries(c.esperado)) {
      if (k === 'veredito') assert.equal(r.veredito, v, `${c.id} veredito`);
      else if (k === 'meses') v.forEach(([i, g, e], m) => { perto(r.meses[m].irradiacao, i, c.id); perto(r.meses[m].geracao, g, c.id); perto(r.meses[m].economia, e, c.id); });
      else perto(r[k], v, `${c.id} ${k}`);
    }
    perto(gpoa(c.telhadoB.entrada), c.telhadoB.gpoa, `${c.id} telhado B`);
  }
});

test('missões RJ-01 e NEG-01 usam o mesmo resultado dos fixtures', async () => {
  const { gerarQuestao } = await import('../gridmaster/engine/missions.js');
  const { missoes } = JSON.parse(readFileSync(new URL('../data/gridmaster-missions.json', import.meta.url)));
  for (const id of ['RJ-01', 'NEG-01']) {
    const m = missoes.find((x) => x.id === id);
    const esperado = casos.find((c) => c.id === id).esperado.geracaoMensal;
    // Confere a base fixa (parâmetros solar da missão) contra o fixture
    perto(simular(m.solar).geracaoMensal, esperado, `${id} base`);
    // Confere que a questão gerada pela semente 1 é coerente com o motor solar
    const q = gerarQuestao(m, 1);
    perto(q.correta, simular({ ...m.solar, ...q.valores }).geracaoMensal, `${id} semente 1`);
  }
});
