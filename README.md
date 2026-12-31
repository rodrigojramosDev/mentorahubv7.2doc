# MentoraHub

![CI](https://github.com/rodrigojramosDev/mentorahub/actions/workflows/ci.yml/badge.svg)
![Código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)
![Conteúdo: CC BY-SA 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--SA%204.0-lightgrey)
![Sem login](https://img.shields.io/badge/login-nenhum-green)
![Versão](https://img.shields.io/badge/vers%C3%A3o-7.3.0-amber)

> A técnica edifica a profissão, mas a compaixão revela o propósito.

## O que há de novo na versão 7.3

- **Governança de dados (JSON Schema Draft 2020-12):** adicionados os schemas dedicados `abaco-referencia.schema.json`, `trilhas-tecnicas.schema.json` e `gridmaster-trilhas.schema.json`, todos integrados ao `scripts/validate.py` junto com a checagem sintática de `templates/template-cartucho.json`.
- **Segurança (CSP estrita no Painel Admin):** lógica JavaScript de `admin.html` extraída para `js/admin.js`, permitindo `script-src 'self'` sem `'unsafe-inline'`, além da correção do reset CSS (`*`).
- **Cache offline alinhado:** `sw.js` da raiz atualizado para `mh-v7.3.0` (incluindo as rotas de `trilhas/` e novos JSONs) e `palavra-e-fe/sw.js` atualizado para `pef-shell-v7.3`, mantendo isolamento total entre os dois escopos.
- **CI/CD corrigido:** `.github/workflows/ci.yml` com indentação YAML ajustada e proteção de shell em `"jsonschema==4.*"`.
- **Navegação:** rótulo `Palavra & Fé` mantido ativo no menu superior via `js/core/ui.js`.

## O que veio na versão 7.2

- **GridMaster expandido (16 missões × 500 sementes):** inclui `RJ-01` e `NEG-01` com parâmetros dinâmicos (`kwp`, `inclinacao`) e 7 novas missões de fórmulas exatas (`RL-01` a `RL-03`, `OE-01`, `OE-02`, `OR-01` e `OR-02`).
- **6 Trilhas de Sementes (`data/gridmaster-trilhas.json`):** sequências prontas para Elétrica & Segurança, RECON Light & Circuitos, Solar & Viabilidade, Orçamentos Renováveis, Edificações & Obra e Orçamentos de Edificações.
- **Montador de Prova / Simulado por URL:** permite ao professor selecionar questões e sementes (`1` a `500`), gerar um link único para compartilhar no WhatsApp ou Google Classroom e receber um bloco único de recibos SHA-256 ao final.
- **Radar da Turma com conferência de sementes e CSV:** valida se os recibos colados batem com as sementes da prova e exporta `radar-turma-mentorahub.csv` sem dados pessoais (*zero-PII*).
- **UI/UX e acessibilidade (WCAG 2.2 AA):** zero estilos inline no `gridmaster/app/app.js`, classes BEM usando tokens de `css/tokens.css`, alinhamento vertical global dos cards (`.grid > .card`) e menu responsivo de três traços (`☰`) na casca comum (`js/core/ui.js`).

## Instale em 3 passos

1. **Fork** deste repositório.
2. **Configure** `config/site.config.json`: nome, polo, cores, links e módulos.
3. **Ative o GitHub Pages**: Settings → Pages → *Deploy from a branch* → `main` / `(root)`.

Ao clonar para outro polo, troque também os dados locais de `data/` (mutirões, transparência) e o `404.html` se o repositório tiver outro nome.

## Por onde começar

| Você é | Vá para |
|---|---|
| Estudante | `/gridmaster/` ou `/trilhas/` |
| Professor | `/gridmaster/` → Guia rápido · Montador de Prova · Radar da Turma |
| Doador ou parceiro | `/mutiroes/` |
| Agente de Saúde | `/acs/` |
| Desenvolvedor | [ARCHITECTURE.md](ARCHITECTURE.md) · [HACKATHON.md](HACKATHON.md) · [CONTRIBUTING.md](CONTRIBUTING.md) |

## Rodar localmente

```bash
python3 -m http.server 8000   # abra http://localhost:8000
npm test                      # testes e paridade (Node 22)
npm run calibrar              # 500 sementes por missão (16 missões)
pip install jsonschema && npm run validar
```

## Licenças e avisos

Código: [MIT](LICENSE). Conteúdo didático (`data/`, textos): [CC BY-SA 4.0](LICENSE-CONTENT.md).
Nome, marca, imagens e `palavra-e-fe/` **não** estão cobertos. Material educacional e simulado: ver [docs/COMPLIANCE.md](docs/COMPLIANCE.md).
