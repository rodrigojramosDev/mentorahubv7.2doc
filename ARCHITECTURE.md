# Arquitetura (v7.2)

Site estático, sem backend, sem dependências em tempo de execução, módulos ES.

```text
config/        identidade do polo e pacote de normas
css/           design tokens (tokens.css) e estilos semânticos BEM (app.css)
data/          todo o conteúdo (JSON), incluindo 16 missões e 6 trilhas de sementes
schemas/       contratos JSON Schema       templates/  modelos
js/core/       casca comum: config, navegação responsiva (☰), glossário, links seguros
gridmaster/
  engine/      cálculo puro, sem DOM (solar, missões, expressões, recibo, SHA-256)
  app/         interface (Guia rápido, Trilhas, Montador por URL, Radar + CSV)
trilhas/       acervo de trilhas técnicas
mutiroes/ acs/ biblioteca/   uma página e um script cada
palavra-e-fe/  app independente, com service worker próprio
admin.html     painel offline que edita transparencia.json e comunidade.json
scripts/       calibrador e validador           tests/   paridade e segurança
```

## Fluxo

`data/*.json` → script da página → DOM por `textContent`. Conteúdo novo é registro JSON, não HTML.

## Decisões

- **Separação de responsabilidades (SoC) e Design Tokens**: `gridmaster/app/app.js` não utiliza estilos inline; a apresentação vive em `css/app.css` com classes BEM (`.gm-panel`, `.exam-builder__*`, `.exam-item__*`, `.gm-radar-*`) apoiadas exclusivamente nas variáveis de `css/tokens.css`.
- **Alinhamento global de cards**: `.grid > .card` usa Flexbox vertical (`height: 100%`) com `margin-top: auto` no bloco `.row` para manter botões alinhados na mesma linha horizontal em todos os módulos.
- **Navegação responsiva e acessível**: `js/core/ui.js` monta o cabeçalho com menu em linha no desktop (`> 820px`) e botão de três traços (`☰`) em telas menores (`<= 820px`), com `aria-expanded`, `aria-controls`, `focus-visible` e fechamento por `Esc`.
- **Missões em JSON**: 16 missões calibráveis × 500 sementes determinísticas com avaliador aritmético próprio; nunca `eval`.
- **Prova / Simulado por URL**: o parâmetro `?prova=ID:SEMENTE,...&titulo=...` carrega uma sequência fixa sem backend nem login e consolida os recibos SHA-256 ao final.
- **Recibo e Radar da Turma**: `GM-XXXX-XXXX|1|missão|semente|resultado|erros|nonce`. O código é o SHA-256 do restante. O Radar aceita conferência opcional contra o link/código da prova e exporta `radar-turma-mentorahub.csv` (100% client-side, zero-PII).
- **Mutirões**: mantêm o formato escrito pelo `JornadaEngine.gs`. `version` é opcional, pois o script atual não a grava.
- **Offline**: rede primeiro, cache como reserva. Mude o nome `CACHE` em `sw.js` a cada versão e inclua arquivos novos na lista.
- **White-label**: o JSON troca nome, cores, links e módulos em tempo de execução. `<title>`, descrição e manifest iniciais continuam estáticos (afeta prévias em redes sociais).
- **i18n**: normas e aviso vivem em `config/packs/`. Os textos de interface ainda estão no código (ver HACKATHON, desafio 4).
