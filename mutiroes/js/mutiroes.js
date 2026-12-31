// SPDX-License-Identifier: MIT
import { iniciar, dados, el, url, externo, copiar, glossar, falha } from '../../js/core/ui.js';
import { STATUS, percentual, ehDemonstracao } from './regras.js';

const brl = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0);
const barra = (rotulo, texto, pct) => el('div', {},
  el('p', {}, `${rotulo}: ${texto} (${pct}%)`),
  (() => { const t = el('div', { class: 'barra', role: 'progressbar', 'aria-label': rotulo, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': pct }, el('span')); t.firstChild.style.width = `${pct}%`; return t; })());

function cartao(m) {
  const status = STATUS[m.status];
  const demo = ehDemonstracao(m);
  const aberto = m.status === 'em_arrecadacao' && !demo;
  return el('article', { class: 'card' },
    el('div', { class: 'row' }, el('span', { class: 'tag' }, m.codigo), el('span', { class: 'tag' }, m.categoria), el('span', { class: `tag ${status.classe}` }, status.rotulo)),
    demo ? el('p', { class: 'aviso' }, el('strong', {}, 'Campanha de demonstração. '), 'Não faça transferências: os dados de pagamento são de exemplo.') : null,
    el('h3', {}, m.titulo), el('p', { class: 'muted' }, m.local),
    barra('Recursos', `${brl(m.arrecadado)} de ${brl(m.meta_financeira)}`, percentual(m.arrecadado, m.meta_financeira)),
    barra('Voluntários certificados', `${m.voluntarios_certificados} de ${m.meta_voluntarios}`, percentual(m.voluntarios_certificados, m.meta_voluntarios)),
    el('details', {}, el('summary', {}, 'Orçamento, materiais e rastreio'),
      el('ul', {}, (m.orcamento || []).map((o) => el('li', {}, `${o.item}: ${brl(o.valor)}`))),
      el('p', {}, `Materiais: ${(m.materiais || []).join(', ')}`),
      el('p', {}, `Rastreio PMM: ${(m.codigos_pmm || []).join(' → ')}`)),
    el('div', { class: 'row' },
      el('a', { class: 'btn', href: url(`gridmaster/?cartucho=${encodeURIComponent(m.cartucho_gridmaster)}`) }, 'Treinar para este mutirão'),
      aberto ? externo('Apoiar ↗', m.url_apoio_form, 'btn pri') : null,
      aberto && m.pix_chave ? el('button', { type: 'button', class: 'btn', onclick: (e) => copiar(e.currentTarget, m.pix_chave) }, 'Copiar chave Pix') : null,
      !demo && ['em_arrecadacao', 'financiado'].includes(m.status) ? externo('Check-in PMM ↗', m.url_checkin_pmm, 'btn') : null));
}

try {
  if (await iniciar('mutiroes')) {
    const banco = await dados('data/mutiroes.json');
    const validos = (banco.mutiroes || []).filter((m) => Object.hasOwn(STATUS, m.status));
    document.getElementById('atualizado').textContent = `Atualizado em ${banco.atualizado_em}.`;
    let ativo = 'todos';
    const desenhar = () => {
      document.getElementById('filtros').replaceChildren(...[['todos', 'Todos'], ...Object.entries(STATUS).map(([k, v]) => [k, v.rotulo])].map(([k, r]) =>
        el('button', { type: 'button', class: 'btn', 'aria-pressed': String(k === ativo), onclick: () => { ativo = k; desenhar(); } }, r)));
      const lista = validos.filter((m) => ativo === 'todos' || m.status === ativo);
      const alvo = document.getElementById('lista');
      alvo.replaceChildren(...(lista.length ? lista.map(cartao) : [el('p', {}, 'Nenhuma campanha com este status.')]));
      glossar(alvo);
    };
    desenhar();
  }
} catch (e) { falha(e); }
