# Requisitos do Atlas

## Fichas e versões consideradas

- O catálogo mantém as 54 fichas existentes e exibe o campo “Versão considerada” a partir de `profile.version`.
- Nesta atualização, preencher 45 fichas com somente a descrição entre parênteses do anexo fornecido pelo usuário. Para A Morte (Marvel), prevalece a correção posterior do usuário: “Mistress Death em sua plenitude como personificação cósmica da morte, em The Thanos Imperative #6”. Não incluir URLs, referências, citações ou nomes de sites nesse campo.
- Manter sem versão: Beyonder, Darkseid, Espectro, Feiticeira Escarlate, Sonho dos Perpétuos, Sr. Creepypasta, Superman, Tribunal Vivo e Yaldabaoth.
- Preservar todos os demais campos e fontes já existentes nas fichas; não criar, remover ou renomear personagens.

## Confrontos

- Preservar os 1.431 pares e os resultados atuais durante esta atualização. O usuário confirmou que os confrontos foram considerados nessas versões e que estão atualizados.
- Nesta importação, não alterar vencedor, status, payload ou sinalizador de desatualização dos pares.
- Para edições administrativas futuras de versão, resumo, atributos, poderes, fraquezas ou observações, continua valendo a regra vigente de marcar os confrontos relacionados como desatualizados, salvo nova instrução explícita do usuário.

## Distribuição dos dados

- Manter `data/atlas/catalog.json` alinhado com o banco compartilhado do Atlas; esse arquivo também alimenta o build somente leitura do GitHub Pages.
