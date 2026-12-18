# Requisitos do Atlas

## Fichas e versões consideradas

- O catálogo mantém as 54 fichas existentes e exibe o campo “Versão considerada” a partir de `profile.version`.
- Nesta atualização, preencher 53 fichas com somente as descrições fornecidas pelo usuário entre parênteses, sem URLs, referências, citações ou nomes de sites. Para A Morte (Marvel), prevalece a correção posterior: “Mistress Death em sua plenitude como personificação cósmica da morte, em The Thanos Imperative #6”. Para os oito nomes restantes enviados posteriormente, usar exatamente os textos informados no pedido de 18/12/2026.
- Manter sem versão apenas Sr. Creepypasta, que o usuário informou ainda estar pendente.
- Preservar todos os demais campos e fontes já existentes nas fichas; não criar, remover ou renomear personagens.

## Confrontos

- Preservar os 1.431 pares e os resultados atuais durante esta atualização. O usuário confirmou que os confrontos foram considerados nessas versões e que estão atualizados.
- Nesta importação, não alterar vencedor, status, payload ou sinalizador de desatualização dos pares.
- Para edições administrativas futuras de versão, resumo, atributos, poderes, fraquezas ou observações, continua valendo a regra vigente de marcar os confrontos relacionados como desatualizados, salvo nova instrução explícita do usuário.

## Distribuição dos dados

- Manter `data/atlas/catalog.json` alinhado com o banco compartilhado do Atlas; esse arquivo também alimenta o build somente leitura do GitHub Pages.
