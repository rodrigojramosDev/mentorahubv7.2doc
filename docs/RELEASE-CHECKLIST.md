# Checklist de publicação — MentoraHub

A publicação técnica não substitui a aprovação institucional. Marque cada item somente após conferência.

## Identidade e conteúdo
- [ ] Nome, descrição e missão aprovados pelo responsável institucional.
- [ ] Links de inscrição e comunidade testados.
- [ ] Programas descritos correspondem às atividades efetivamente disponíveis.
- [ ] Nenhuma parceria, endereço, horário ou vínculo institucional é sugerido sem autorização.

## Indicadores e transparência
- [ ] Cada indicador tem definição, unidade e método de contagem.
- [ ] Existe período de referência e data de atualização.
- [ ] Há documentos de suporte e responsável pela validação.
- [ ] O texto público distingue atividades, entregas, resultados e impactos.
- [ ] Alegações de auditoria só aparecem se houve auditoria documentada.

## Pessoas e imagem
- [ ] Identidade e função de cada pessoa foram confirmadas.
- [ ] Autorizações de imagem, nome, biografia e depoimento cobrem a finalidade e o canal de publicação.
- [ ] Links externos pertencem à pessoa apresentada.
- [ ] Há procedimento de retirada ou correção de conteúdo.
- [ ] Conteúdo envolvendo crianças e adolescentes passou por revisão específica e salvaguardas adequadas.

## Segurança, privacidade e acessibilidade
- [ ] Nenhum dado pessoal desnecessário está no repositório público.
- [ ] Nenhuma credencial ou segredo foi versionado.
- [ ] Navegação por teclado e foco visível foram testados.
- [ ] Leitor de tela e zoom/reflow foram verificados em dispositivos reais.
- [ ] Contraste e estrutura de títulos foram avaliados.
- [ ] Movimento reduzido é respeitado.
- [ ] Links externos abrem com `rel="noopener noreferrer"` quando usam nova aba.

## Publicação
- [ ] `npm test` passou localmente.
- [ ] Pull request revisado por outra pessoa, quando houver equipe disponível.
- [ ] GitHub Pages configurado para GitHub Actions.
- [ ] Execução do workflow concluída sem erros.
- [ ] Versão publicada foi verificada em celular e desktop.
- [ ] Se incorporada ao Google Sites, o iframe/integração foi testado no ambiente real.

## MVP 7.2 (atualizado)

- [ ] `npm test`, `npm run calibrar` e `npm run validar` passam.
- [ ] Chave Pix e formulários reais em `data/mutiroes.json` (com "exemplo" a campanha fica como demonstração).
- [ ] Depoimentos confirmados e com autorização antes de marcar `"verificado": true`.
- [ ] Missões revisadas por docente antes de `"status": "publicada"`.
- [ ] ACS+ revisado por profissional de saúde.
- [ ] Ábaco de Referência conferido (docs/PARIDADE.md).
- [ ] Titulares concordam com as licenças MIT e CC BY-SA 4.0 (antes não havia licença aberta).
- [ ] Testado em celular, com leitor de tela e offline.
