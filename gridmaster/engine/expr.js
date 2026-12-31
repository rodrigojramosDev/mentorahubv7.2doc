// SPDX-License-Identifier: MIT
// Avaliador aritmético seguro (sem eval), para que missões novas nasçam só em JSON.
const FUNCOES = { min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor, round: Math.round, sqrt: Math.sqrt, abs: Math.abs };

export function avaliar(expressao, variaveis = {}) {
  const fichas = String(expressao).match(/\d+(\.\d+)?|[A-Za-z_]\w*|[-+*/(),]|\S/g) || [];
  let i = 0;
  const erro = (m) => { throw new Error(`Expressão inválida "${expressao}": ${m}`); };
  const consumir = (f) => { if (fichas[i++] !== f) erro(`esperado ${f}`); };
  function soma() {
    let v = produto();
    while (fichas[i] === '+' || fichas[i] === '-') v = fichas[i++] === '+' ? v + produto() : v - produto();
    return v;
  }
  function produto() {
    let v = fator();
    while (fichas[i] === '*' || fichas[i] === '/') v = fichas[i++] === '*' ? v * fator() : v / fator();
    return v;
  }
  function fator() {
    const f = fichas[i++];
    if (f === '-') return -fator();
    if (f === '(') { const v = soma(); consumir(')'); return v; }
    if (/^\d/.test(f)) return Number(f);
    if (Object.hasOwn(FUNCOES, f)) {
      consumir('(');
      const args = [soma()];
      while (fichas[i] === ',') { i++; args.push(soma()); }
      consumir(')');
      return FUNCOES[f](...args);
    }
    if (Object.hasOwn(variaveis, f)) return variaveis[f];
    return erro(`símbolo desconhecido ${f}`);
  }
  const r = soma();
  if (i !== fichas.length) erro('sobrou texto');
  return r;
}
