# Paridade entre planilhas e código

## O que é conferido pela CI

| Planilha | Código | Como |
|---|---|---|
| Simulador Universal | `gridmaster/engine/solar.js` | 120 cenários recalculados no LibreOffice (`data/gridmaster-fixtures.json`), tolerância relativa 1e-7 |
| Comparar 2 Telhados (irradiação) | `gpoa()` | os mesmos 120 cenários, telhado B |
| Auditoria de mutirões (L+M+N = meta) | `scripts/validate.py` | regra na CI |

Não coberto: textos dos veredictos (reescritos), coleta de coordenadas em texto e o texto "MELHOR ESCOLHA". As planilhas de conteúdo foram importadas uma vez; a paridade delas não é reconferida pela CI.

## Divergência entre o Ábaco de Referência e o Simulador

As duas abas da mesma planilha não concordam (Araruama; fração em relação a 30° Norte):

| Telhado | Simulador | Ábaco |
|---|---|---|
| Laje | 0,93 | 0,72 |
| 15° Norte | 0,98 | 0,89 |
| 15° Leste | 0,92 | 0,71 |
| 15° Sul | 0,86 | 0,50 |
| 30° Leste | 0,88 | 0,67 |
| 30° Sul | 0,76 | 0,28 |

Um indício: com GHI 4,92 e GTI 5,21, a laje recebe cerca de 94% do plano ideal, o que o ábaco (72%) contradiz. A dica "Sul perde até 70%" segue o ábaco. **Pendente:** um docente ou pesquisador deve conferir a origem da tabela. Até lá ela fica em `data/abaco-referencia.json` marcada `em_revisao` e não é exibida no site.

## Outras observações do modelo

- No ângulo ideal o aproveitamento passa de 100% (parcela do solo somada ao GTI).
- Fatores mensais fixos, sem variação por latitude ou inclinação.
- A tabela anual usa 365 dias e a geração anual usa 365,25; há pequena diferença entre as duas somas.
