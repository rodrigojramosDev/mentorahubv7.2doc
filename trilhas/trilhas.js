// SPDX-License-Identifier: MIT
import { dados, el, falha, iniciar } from '../js/core/ui.js';

let todas = [];
let filtroCat = 'todas';
let termo = '';

function render() {
  const wrap = document.getElementById('tr-lista');
  const q = termo.trim().toLowerCase();
  const filtradas = todas.filter((t) => {
    const okCat = filtroCat === 'todas' || t.categoria === filtroCat;
    if (!okCat) return false;
    if (!q) return true;
    return JSON.stringify(t).toLowerCase().includes(q);
  });

  if (!filtradas.length) {
    wrap.replaceChildren(el('p', { class: 'aviso' }, 'Nenhuma trilha ou módulo encontrado para esse filtro.'));
    return;
  }

  wrap.replaceChildren(...filtradas.map((t) => {
    const card = el('article', { class: 'tr-card' },
      el('div', { class: 'tr-meta' },
        el('span', { class: 'tr-badge' }, t.categoria),
        el('span', { class: 'tr-badge' }, t.curso),
        el('span', { class: 'tr-badge' }, t.carga_estimada),
        el('span', { class: 'tr-badge' }, t.nivel)
      ),
      el('h2', {}, t.titulo),
      el('p', { class: 'tr-sub' }, t.subtitulo),
      ...t.modulos.map((m, idx) =>
        el('details', { class: 'tr-mod', open: idx === 0 || !!q },
          el('summary', {}, `${m.codigo} · ${m.titulo}`),
          el('div', { class: 'tr-mod-body' },
            el('p', { style: 'margin:12px 0 6px;font-size:0.93rem;color:#334155;' }, m.resumo),
            el('h4', {}, 'Conteúdo & Conceitos-Chave'),
            el('ul', {}, ...m.topicos.map((tp) => el('li', {}, tp))),
            el('h4', {}, 'Checklist Prático'),
            el('ul', {}, ...m.checklist.map((ck) => el('li', {}, '☐ ' + ck))),
            el('div', { class: 'tr-erro' }, el('strong', {}, 'Erro comum a evitar: '), m.erro_comum)
          )
        )
      )
    );
    card.style.setProperty('--tr-cor', t.cor || '#F59E0B');
    return card;
  }));
}

async function main() {
  const ctx = await iniciar('trilhas');
  if (!ctx) return;
  const info = await dados('data/trilhas-tecnicas.json');
  document.getElementById('tr-aviso').textContent = info.aviso;
  todas = info.trilhas || [];

  document.getElementById('tr-busca').addEventListener('input', (e) => {
    termo = e.target.value;
    render();
  });
  document.querySelectorAll('.tr-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tr-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filtroCat = btn.dataset.cat;
      render();
    });
  });

  render();
}

main().catch(falha);
