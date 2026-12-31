// SPDX-License-Identifier: MIT
import { iniciar, dados, el, glossar, falha } from '../js/core/ui.js';

const CLASSE = { Verde: 'ok', Amarelo: 'warn', Laranja: 'warn', Vermelho: 'bad', Roxo: '' };
const selo = (cor) => el('span', { class: `tag ${CLASSE[cor] ?? ''}` }, cor);
const bloco = (titulo, itens, desenhar) => (itens.length ? el('div', {}, el('h3', {}, titulo), el('div', { class: 'grid' }, itens.map((i) => el('article', { class: 'card' }, desenhar(i))))) : null);

try {
  if (await iniciar('acs')) {
    const b = await dados('data/acs-modulos.json');
    document.getElementById('aviso').textContent = b.aviso;
    const ativos = b.modulos.filter((m) => m.status === 'Ativo');
    const desenhar = () => {
      const m = ativos.find((x) => x.slug === location.hash.slice(1)) || ativos[0];
      const de = (lista) => lista.filter((i) => i.modulo === m.id);
      document.getElementById('protocolos').replaceChildren(...ativos.map((x) =>
        el('button', { type: 'button', class: 'btn', 'aria-pressed': String(x === m), onclick: () => { location.hash = x.slug; } }, x.nome)));
      const alvo = document.getElementById('detalhe');
      alvo.replaceChildren(el('h2', {}, m.nome), el('p', {}, `${m.publico}. ${m.objetivo}`),
        ...[bloco('O que fazer na visita', de(b.tarefasACS), (t) => [selo(t.cor), el('p', {}, el('strong', {}, t.tarefa)), el('p', {}, t.dica)]),
          bloco('Acompanhamento', de(b.parametrosCiclo), (p) => [el('p', {}, el('strong', {}, p.parametro)), el('p', {}, p.periodicidade), el('p', {}, 'Se atrasado: ', selo(p.corAlerta)), el('p', { class: 'muted' }, p.observacao)]),
          bloco('Exames de referência no SUS', de(b.examesSUS), (x) => [el('p', {}, el('strong', {}, x.exame)), el('p', {}, x.finalidade), el('p', { class: 'muted' }, x.observacao)]),
          bloco('Cuidado com a automedicação', de(b.riscosAutomedicacao), (r) => [el('p', {}, el('strong', {}, r.risco)), el('p', {}, r.porque), el('p', {}, r.orientacao)])].filter(Boolean));
      glossar(alvo);
    };
    document.getElementById('cores').replaceChildren(...b.dicionarioCores.map((c) => el('article', { class: 'card' }, selo(c.cor), el('h3', {}, c.nivel), el('p', {}, c.significado), el('p', {}, c.conduta))));
    addEventListener('hashchange', desenhar);
    desenhar();
  }
} catch (e) { falha(e); }
