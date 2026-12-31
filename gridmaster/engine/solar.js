// SPDX-License-Identifier: MIT
// Motor solar puro (sem DOM). Espelha a aba "Simulador Universal" do Ábaco Solar.
const rad = (g) => (g * Math.PI) / 180;

export const SOMBRA = Object.freeze({ nenhuma: 1, pouca: 0.88, muita: 0.65 });
export const SUJEIRA = Object.freeze({ baixa: 0.01, normal: 0.03, alta: 0.07 });
export const FATORES_MENSAIS = Object.freeze([1.14, 1.13, 1.05, 0.94, 0.85, 0.8, 0.83, 0.93, 0.98, 1.06, 1.11, 1.18]);
const DIAS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Irradiação no plano do telhado (kWh/m²/dia). azimute: 0 = Norte, 90 = Leste. */
export function gpoa({ ghi, gti, opta, inclinacao, azimute, latitude = -22.87, sombra = 'nenhuma' }) {
  const az = latitude < 0 ? azimute : (azimute + 180) % 360;
  const difusa = (ghi * (1 + Math.cos(rad(inclinacao)))) / 2;
  const direta = (gti - (ghi * (1 + Math.cos(rad(opta)))) / 2)
    * (Math.sin(rad(inclinacao)) / Math.max(0.05, Math.sin(rad(opta))))
    * Math.cos(rad(az));
  const solo = (ghi * 0.2 * (1 - Math.cos(rad(inclinacao)))) / 2;
  return Math.max(0.25 * ghi, (difusa + direta + solo) * SOMBRA[sombra]);
}

/** Eficiência global (PR) com perdas por calor e sujeira. */
export function performanceRatio({ temp, sujeira = 'normal' }) {
  return Math.max(0.65, Math.min(0.86, 0.84 - Math.max(0, (temp - 25) * 0.004) - SUJEIRA[sujeira]));
}

export function veredito(aproveitamento, sombra) {
  if (sombra === 'muita') return 'alerta_sombra';
  if (aproveitamento >= 0.95) return 'excelente';
  if (aproveitamento >= 0.85) return 'muito_bom';
  if (aproveitamento >= 0.75) return 'aceitavel';
  return 'baixa';
}

export function simular(e) {
  const irr = gpoa(e);
  const pr = performanceRatio(e);
  const geracaoMensal = irr * e.kwp * pr * 30.4375;
  const geracaoAnual = irr * e.kwp * pr * 365.25;
  const economiaAnual = geracaoAnual * e.tarifa;
  const aproveitamento = irr / e.gti;
  const meses = FATORES_MENSAIS.map((f, i) => {
    const irradiacao = irr * f;
    const geracao = irradiacao * e.kwp * pr * DIAS[i];
    return { irradiacao, geracao, economia: geracao * e.tarifa };
  });
  return {
    gpoa: irr,
    pr,
    aproveitamento,
    geracaoMensal,
    geracaoAnual,
    economiaMensal: geracaoMensal * e.tarifa,
    economiaAnual,
    perdaAnual: (geracaoMensal - e.gti * e.kwp * pr * 30.4375) * 12 * e.tarifa,
    payback: economiaAnual > 0 ? (e.investimento || 0) / economiaAnual : 0,
    retorno25: economiaAnual * 25 - (e.investimento || 0),
    veredito: veredito(aproveitamento, e.sombra || 'nenhuma'),
    meses
  };
}
