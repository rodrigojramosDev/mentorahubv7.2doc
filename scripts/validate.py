#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Valida os JSONs contra schemas/, confere regras de negócio e procura dados pessoais."""
import json, re, sys, pathlib
from jsonschema import Draft202012Validator

raiz = pathlib.Path(__file__).resolve().parent.parent
ler = lambda p: json.loads((raiz / p).read_text(encoding='utf-8'))
erros = []

PARES = [('config/site.config.json', 'site.config')] + [(f'data/{n}.json', n) for n in
         ['gridmaster-missions', 'gridmaster-trilhas', 'mutiroes', 'acs-modulos', 'trilhas', 'trilhas-tecnicas', 'abaco-referencia', 'social-missions', 'glossario', 'faq', 'transparencia', 'comunidade']] + [
         ('templates/template-missao.json', 'missao'), ('templates/template-modulo-acs.json', 'acs-modulo')]

for arquivo, schema in PARES:
    for e in Draft202012Validator(ler(f'schemas/{schema}.schema.json')).iter_errors(ler(arquivo)):
        erros.append(f'{arquivo}: {"/".join(map(str, e.path))}: {e.message}')

# Validação mínima de sintaxe para o template de cartucho (sem schema dedicado)
if (raiz / 'templates/template-cartucho.json').exists():
    try:
        ler('templates/template-cartucho.json')
    except Exception as exc:
        erros.append(f'templates/template-cartucho.json: JSON inválido ({exc})')

for m in ler('data/mutiroes.json')['mutiroes']:
    if sum(o['valor'] for o in m['orcamento']) != m['meta_financeira']:
        erros.append(f"{m['codigo']}: orçamento não fecha com a meta financeira")
    if m['codigo'] not in m['codigos_pmm']:
        erros.append(f"{m['codigo']}: código PMM não inclui o próprio mutirão")

acs = ler('data/acs-modulos.json')
ids = {m['id'] for m in acs['modulos']}
for chave in ['parametrosCiclo', 'examesSUS', 'riscosAutomedicacao', 'tarefasACS']:
    erros += [f"acs {chave}: módulo inexistente {i['modulo']}" for i in acs[chave] if i['modulo'] not in ids]

PII = {'CPF': r'\b\d{3}\.\d{3}\.\d{3}-\d{2}\b', 'telefone': r'\(?\b\d{2}\)?\s?9\d{4}-?\d{4}\b',
       'e-mail': r'\b[\w.+-]+@(?!exemplo\.)[\w-]+\.[\w.]+\b'}
for p in [*raiz.glob('data/*.json'), *raiz.glob('config/**/*.json')]:
    if p.name == 'gridmaster-fixtures.json':
        continue
    texto = p.read_text(encoding='utf-8')
    erros += [f'{p.name}: possível {nome}' for nome, rx in PII.items() if re.search(rx, texto)]

print('\n'.join(erros) if erros else 'Schemas, regras e varredura de PII: OK')
sys.exit(1 if erros else 0)
