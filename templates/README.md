# Modelos

JSON não aceita comentários; os campos estão explicados aqui.

## template-missao.json → `data/gridmaster-missions.json` (lista `missoes`)
- `id`: duas ou três letras e dois dígitos, único. `pmm`: `GM-<EL|HI|ER|PI>-NN`.
- `status`: comece como `rascunho_para_revisao_docente`; um docente muda para `publicada`.
- `parametros`: `{min, max, passo}` por variável. A semente (1 a 500) escolhe os valores.
- `calculo` e `distratores[].calculo`: aritmética com `+ - * / ( )`, `min max ceil floor round sqrt abs`.
- `seguranca.opcoes`: exatamente uma com `erro: null`. Erros: `seg.* inst.* mat.* diag.*`.
- Depois: `npm run calibrar && npm test && npm run validar`.

## template-cartucho.json
Um cartucho agrupa missões. Para um cartucho **novo**, acrescente-o em `cartuchos` e nos `enum` de `schemas/`.

## template-modulo-acs.json → `data/acs-modulos.json` (lista `modulos`)
Depois do módulo, acrescente itens com o mesmo `id` em `tarefasACS`, `parametrosCiclo`, `examesSUS` e `riscosAutomedicacao`.
Conteúdo de saúde exige revisão por profissional antes de `status: "Ativo"`.
