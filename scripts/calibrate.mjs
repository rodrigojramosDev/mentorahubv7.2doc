// SPDX-License-Identifier: MIT
// Calibrador: roda as 500 sementes de cada missão e reprova questões ambíguas.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gerarQuestao, SEMENTES } from '../gridmaster/engine/missions.js';

export function calibrar(missoes) {
  const falhas = [];
  for (const m of missoes) {
    if (m.seguranca.opcoes.filter((o) => !o.erro).length !== 1) falhas.push(`${m.id}: segurança precisa de exatamente 1 resposta correta`);
    for (const o of [...m.seguranca.opcoes, ...m.distratores]) if (o.erro && !/^(seg|inst|mat|diag)\.[a-z0-9_]+$/.test(o.erro)) falhas.push(`${m.id}: código de erro inválido ${o.erro}`);
    for (let s = 1; s <= SEMENTES; s++) {
      const q = gerarQuestao(m, s);
      const textos = q.opcoes.map((o) => o.texto);
      if (q.opcoes.some((o) => !Number.isFinite(o.valor) || o.valor <= 0)) { falhas.push(`${m.id} semente ${s}: valor não positivo ou não finito`); break; }
      if (new Set(textos).size !== textos.length) { falhas.push(`${m.id} semente ${s}: alternativas repetidas (${textos.join(' | ')})`); break; }
      if (/undefined|NaN|\{/.test(q.enunciado)) { falhas.push(`${m.id} semente ${s}: enunciado incompleto`); break; }
    }
  }
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { missoes } = JSON.parse(readFileSync(new URL('../data/gridmaster-missions.json', import.meta.url)));
  const falhas = calibrar(missoes);
  falhas.forEach((f) => console.error('✗', f));
  console.log(`${missoes.length} missões × ${SEMENTES} sementes: ${falhas.length ? falhas.length + ' falha(s)' : 'OK'}`);
  process.exit(falhas.length ? 1 : 0);
}
