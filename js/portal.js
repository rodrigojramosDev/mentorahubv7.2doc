// SPDX-License-Identifier: MIT
import { iniciar, dados, el, url, externo, copiar, glossar, falha } from './core/ui.js';

const $ = (id) => document.getElementById(id);
const MODULOS = {
  gridmaster: ['Treinar (GridMaster)', 'Missões de elétrica, hidráulica, solar e pintura, com recibo.'],
  mutiroes: ['Apoiar um mutirão', 'Veja orçamento aberto, metas e como participar.'],
  acs: ['Apoio ao Agente de Saúde', 'Oito protocolos em linguagem simples.'],
  devocional: ['Palavra & Fé', 'Devocional offline, sem anúncios.'],
  biblioteca: ['Entender os detalhes', 'Cálculos, privacidade e glossário.']
};

try {
  const { config } = await iniciar('portal');
  const s = config.site;
  $('nome').textContent = s.name;
  $('tagline').textContent = s.tagline;
  $('descricao').textContent = s.description;
  $('participar').append(...[externo('Fazer inscrição ↗', config.links.inscricao, 'btn pri'), externo('Entrar na comunidade ↗', config.links.comunidade, 'btn')].filter(Boolean));
  $('modulos').append(...Object.entries(MODULOS).filter(([k]) => config.modules[k]).map(([k, [t, d]]) =>
    el('article', { class: 'card' }, el('h3', {}, el('a', { href: url(config.routes[k]) }, t)), el('p', {}, d))));

  const [tri, soc, tra, faq, com] = await Promise.all(['trilhas', 'social-missions', 'transparencia', 'faq', 'comunidade'].map((n) => dados(`data/${n}.json`)));
  $('lista-trilhas').append(...tri.trilhas.map((t) => el('article', { class: 'card' },
    el('span', { class: 'tag' }, t.etapa), el('h3', {}, t.nome), el('p', {}, t.proposito),
    el('details', {}, el('summary', {}, 'Como praticar'), el('p', {}, `Matriz CHA: ${t.cha}`), el('p', {}, `Em duplas: ${t.pares}`), el('a', { href: url(t.rota) }, 'Ir')))));
  $('frentes').append(...config.institucional.frentes.map((f) => el('article', { class: 'card' }, el('h3', {}, f.titulo), el('p', {}, f.texto))));
  $('lista-missoes').append(...soc.missoes.map((m) => el('article', { class: 'card' },
    el('span', { class: 'tag' }, `${m.trilha} · ${m.canal}`), el('h3', {}, m.titulo), el('p', {}, m.acao), el('p', { class: 'muted' }, `Código PMM: ${m.pmm}`),
    el('button', { type: 'button', class: 'btn', onclick: (e) => copiar(e.currentTarget, `${m.titulo}: ${m.acao} #${s.name} ${m.pmm}`) }, 'Copiar texto'))));
  $('indicadores').append(...(tra.indicadores || []).map((i) => el('article', { class: 'card' },
    el('h3', {}, i.unidade === 'R$' ? `R$ ${Number(i.valor).toLocaleString('pt-BR')}` : `${Number(i.valor).toLocaleString('pt-BR')} ${i.unidade}`), el('p', {}, i.label))));
  $('atualizado').textContent = `${tra.periodicidade}. Última atualização: ${tra.ultima_atualizacao}.`;
  $('depoimentos').append(...(tra.depoimentos || []).filter((d) => d.status === 'Aprovado').map((d) => el('figure', { class: 'card' },
    d.verificado ? null : el('span', { class: 'tag warn' }, 'Relato ilustrativo'), el('p', {}, d.relato), el('figcaption', { class: 'muted' }, d.perfil))));
  $('pessoas').append(...[...com.professores, ...com.alunos].filter((p) => p.status === 'ativo').map((p) => el('figure', { class: 'card' },
    el('h3', {}, p.nome), el('p', { class: 'muted' }, p.papel), el('p', {}, p.frase), p.linkedin ? externo('LinkedIn ↗', p.linkedin) : null)));

  const personas = [...new Set(faq.perguntas.map((p) => p.persona))];
  $('lista-faq').append(...personas.flatMap((pe) => [el('h3', {}, pe), ...faq.perguntas.filter((p) => p.persona === pe).map((p) =>
    el('details', {}, el('summary', {}, p.pergunta), el('p', {}, p.resposta), el('a', { href: p.link.startsWith('https:') ? p.link : url(p.link) }, 'Abrir')))]));
  $('texto-oracao').append(...config.institucional.oracao.map((l) => el('p', {}, l)));
  glossar(document.querySelector('main'));
} catch (e) { falha(e); }
