// SPDX-License-Identifier: MIT
import { el } from '../../js/core/ui.js';
import { simular, formatar } from '../engine/engine.js';

const DIRECOES = [['Norte', 0], ['Norte-Nordeste', 22], ['Nordeste', 45], ['Leste-Nordeste', 67], ['Leste', 90], ['Leste-Sudeste', 112], ['Sudeste', 135], ['Sul-Sudeste', 157], ['Sul', 180], ['Sul-Sudoeste', 202], ['Sudoeste', 225], ['Oeste-Sudoeste', 247], ['Oeste', 270], ['Oeste-Noroeste', 292], ['Noroeste', 315], ['Norte-Noroeste', 337]];
const NUMEROS = [['latitude', 'Latitude (Sul é negativo)', -22.87, -90, 90], ['ghi', 'GHI (kWh/m²/dia)', 4.92, 0.5, 9], ['gti', 'GTI (kWh/m²/dia)', 5.21, 0.5, 10], ['opta', 'OPTA (graus)', 21, 0, 90], ['temp', 'TEMP (°C)', 24.3, -30, 55], ['inclinacao', 'Inclinação do telhado (°)', 15, 0, 90], ['kwp', 'Potência (kWp)', 5, 0.1, 1000], ['tarifa', 'Tarifa (R$/kWh)', 0.92, 0, 20], ['investimento', 'Investimento (R$)', 22000, 0, 100000000]];
const VEREDITOS = { alerta_sombra: 'Alerta de sombra: resolva a sombra antes de instalar.', excelente: 'Excelente: 95% ou mais do ideal.', muito_bom: 'Muito bom: 85% a 94% do ideal.', aceitavel: 'Aceitável: 75% a 84%. Avalie compensar com mais módulos.', baixa: 'Baixa incidência: avalie outra água do telhado.' };

export function montarSimulador(form, saida) {
  const opcoes = (nome, rotulo, pares) => el('label', {}, rotulo, el('select', { name: nome }, pares.map(([v, t]) => el('option', { value: v }, t))));
  form.append(
    ...NUMEROS.map(([nome, rotulo, valor, min, max]) => el('label', {}, rotulo, el('input', { type: 'number', name: nome, value: valor, min, max, step: 'any', required: true }))),
    opcoes('azimute', 'Direção do telhado', DIRECOES.map(([t, g]) => [g, `${t} (${g}°)`])),
    opcoes('sombra', 'Sombra entre 9h e 15h', [['nenhuma', 'Sem sombra'], ['pouca', 'Pouca'], ['muita', 'Muita']]),
    opcoes('sujeira', 'Sujeira', [['normal', 'Normal'], ['baixa', 'Baixa'], ['alta', 'Alta (maresia/poeira)']])
  );
  const calcular = () => {
    if (!form.checkValidity()) { saida.replaceChildren(el('p', { class: 'aviso' }, 'Confira os campos destacados.')); return; }
    const e = Object.fromEntries(new FormData(form));
    for (const k of [...NUMEROS.map((n) => n[0]), 'azimute']) e[k] = Number(e[k]);
    const r = simular(e);
    saida.replaceChildren(el('div', { class: 'card' },
      el('p', {}, el('strong', {}, VEREDITOS[r.veredito])),
      el('p', {}, `Geração: ${formatar(r.geracaoMensal)} kWh/mês · ${formatar(r.geracaoAnual)} kWh/ano`),
      el('p', {}, `Economia: R$ ${formatar(r.economiaMensal, 2)}/mês · retorno simples em ${formatar(r.payback, 1)} anos`),
      el('p', { class: 'muted' }, `Irradiação no telhado ${formatar(r.gpoa, 2)} kWh/m²/dia · PR ${formatar(r.pr, 2)} · ${formatar(r.aproveitamento * 100)}% do GTI. Estimativa educativa.`)));
  };
  form.addEventListener('input', calcular);
  form.addEventListener('submit', (e) => e.preventDefault());
  calcular();
}
