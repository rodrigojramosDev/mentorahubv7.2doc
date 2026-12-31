# Conformidade

Esta é uma autoavaliação. Não é parecer jurídico nem certificação.

| Padrão | Implementado | Pendente |
|---|---|---|
| WCAG 2.2 AA | idioma, landmarks, link de salto, foco visível, teclado, `aria-live`, movimento reduzido | teste com leitor de tela e zoom em aparelhos reais; auditoria automatizada |
| LGPD (privacidade desde o projeto) | sem formulários próprios de dados pessoais, sem rastreadores, varredura de PII na CI | avaliar formulários externos (inscrição, apoio, check-in) e o grupo de WhatsApp; autorizações de depoimentos |
| OWASP | CSP restritiva nas páginas novas, sem `innerHTML`, sem segredos, links só https | `admin.html` ainda usa script inline (`unsafe-inline`) |
| DPG Standard | licença aberta, documentação, privacidade | o registro exige candidatura e avaliação externa; relação com ODS a documentar |
| REUSE/SPDX | cabeçalhos SPDX e `REUSE.toml` | rodar `reuse lint` e `reuse download --all` |

## Normas técnicas

ABNT NBR 5410, NR-10 e NR-35 são apenas citadas, sem reprodução.

## Saúde

O módulo ACS+ é educativo. Antes de uso em campo, um profissional de saúde da equipe deve revisar `data/acs-modulos.json` contra os protocolos vigentes.

## Mutirões e doações

Antes de receber dinheiro: definir o titular da chave Pix, a prestação de contas e verificar as regras aplicáveis à arrecadação.

## Terceiros

GitHub Pages registra dados técnicos de acesso (como IP) segundo a política do GitHub.
