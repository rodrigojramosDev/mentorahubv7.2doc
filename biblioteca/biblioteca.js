// SPDX-License-Identifier: MIT
import { iniciar, dados, el, falha } from '../js/core/ui.js';

const simples = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
try {
  const ctx = await iniciar('biblioteca');
  if (ctx) {
    document.getElementById('normas').replaceChildren(...ctx.pacote.normas.map((n) => el('li', {}, `${n.codigo}: ${n.tema}`)));
    const { termos } = await dados('data/glossario.json');
    const busca = document.getElementById('busca');
    const desenhar = () => {
      const q = simples(busca.value);
      const lista = termos.filter((t) => simples(`${t.termo} ${t.explicacao} ${t.categoria}`).includes(q));
      document.getElementById('contagem').textContent = `${lista.length} termo(s)`;
      document.getElementById('termos').replaceChildren(...lista.map((t) => el('article', { class: 'card' }, el('span', { class: 'tag' }, t.categoria), el('h3', {}, t.termo), el('p', {}, t.explicacao))));
    };
    busca.addEventListener('input', desenhar);
    desenhar();
  }
} catch (e) { falha(e); }
