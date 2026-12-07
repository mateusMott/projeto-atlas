# Notas da importação de confrontos do Atlas

## Fonte e regra de precedência

A base nova foi transcrita do arquivo enviado pelo usuário, `AtlasPersonagens—Confrontosporcategoria.pdf`. O campo de resultado é exclusivamente a coluna **“Vencedor revisado”**; **“Resultado anterior”** não foi usado. A transcrição versionada está em `data/atlas/pdf-confrontos.json`, e `scripts/import_pdf_confrontos.py` gera o arquivo completo `data/atlas/research.json`.

O PDF contém 395 duplas: Marvel 78, DC 276, Anime 21, SCP 10 e Outros 10. As 395 linhas correspondem a duplas distintas; as outras 1.036 combinações entre as 54 fichas ficam com estado **Em Pesquisa**. Dos 395 resultados revisados, 391 identificam um dos participantes e quatro não identificam vencedor individual. Nenhuma explicação de vitória foi importada ou criada.

## Exceções preservadas

| Nº do PDF | Texto literal em “Vencedor revisado” | Tratamento |
| --- | --- | --- |
| 0267 | `C · Contenção coletiva` | Sem `winnerId`; preservar como rótulo do resultado e mostrar **Em Analise**. |
| 1213 | `Empate / Vínculo` | Sem `winnerId`; preservar como rótulo do resultado e mostrar **Em Analise**. |
| 1148 | `The Presence Ou empate` | Sem `winnerId`; não converter em vitória de The Presence; preservar como rótulo e mostrar **Em Analise**. |
| 0402 | `voce que escolhe manus` | Sem `winnerId`; preservar como rótulo do resultado e mostrar **Em Analise**. |

A introdução do PDF informa que os quatro confrontos de MrCreepyPasta não têm placar, mas as células da coluna “Vencedor revisado” desses duelos indicam Azathoth, Eru Ilúvatar, Hajun e Yog-Sothoth, respectivamente (linhas 0430, 0679, 0955 e 1375). Como o usuário designou a coluna como fonte de verdade, foram importados os quatro valores da coluna; a nota introdutória não os substituiu.

## Correspondência com fichas preservadas

O catálogo de 54 fichas não foi alterado. A importação usa aliases explícitos para variações de grafia presentes no PDF: `Primeiro Firmamento` → `O Primeiro Firmamento`; `Morte dos Perpétuos` → ficha `A Morte` (ID `a-morte`); `Leviatã de The Unwritten` → ficha `Leviatã`; `Lúcifer Morningstar` → `Lucifer`; `Sr. Mxyzptlk` → `Senhor Mxyzptlk`; `Tenchi (forma superior)` → `Kami Tenchi`; `Irmãos Morte` → `Os Irmãos Morte`; `SCP-001 (Swann)` → ficha `SCP-001 (S. Andrew Swann)`; `MrCreepyPasta` → `Sr. Creepypasta`. Variações de acento, pontuação e o complemento entre parênteses em `Monitor Primordial (Overvoid)` são normalizadas apenas para localizar a ficha correspondente.

Em alguns casos a categoria usada pela tabela do PDF diverge do universo registrado na ficha (notadamente A Morte, Leviatã e Hajun). A categoria da linha é mantida como metadado de origem; as fichas e sua classificação não são regravadas. O importador encerra com erro se encontrar participante sem ficha, dupla repetida, vencedor que não esteja entre os participantes ou contagens inesperadas.
