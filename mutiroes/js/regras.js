// SPDX-License-Identifier: MIT
export const STATUS = Object.freeze({
  em_arrecadacao: { rotulo: 'Em arrecadação', classe: 'warn' },
  financiado: { rotulo: 'Financiado', classe: 'ok' },
  concluido: { rotulo: 'Concluído', classe: 'ok' },
  encerrado: { rotulo: 'Encerrado', classe: '' }
});
export const percentual = (atual, meta) => (Number(meta) > 0 ? Math.min(100, Math.round(((Number(atual) || 0) / Number(meta)) * 100)) : 0);
/** Trava de segurança: dado de exemplo nunca vira botão de pagamento. */
export const ehDemonstracao = (m) => [m.pix_chave, m.url_apoio_form, m.url_checkin_pmm].some((v) => /exemplo|example|COLAR_LINK/i.test(String(v || '')));
