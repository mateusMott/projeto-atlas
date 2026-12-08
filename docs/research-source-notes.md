# Notas da importação de confrontos do Atlas

## Fonte e regra de precedência

A base nova foi transcrita do arquivo enviado pelo usuário, `AtlasPersonagens—Confrontosporcategoria.pdf`. O campo de resultado é exclusivamente a coluna **“Vencedor revisado”**; **“Resultado anterior”** não foi usado. A transcrição versionada está em `data/atlas/pdf-confrontos.json`, e `scripts/import_pdf_confrontos.py` gera o arquivo completo `data/atlas/research.json`.

O PDF contém 395 duplas: Marvel 78, DC 276, Anime 21, SCP 10 e Outros 10. As 395 linhas correspondem a duplas distintas; as outras 1.036 combinações entre as 54 fichas ficam com estado **Em Pesquisa**. Dos 395 resultados, 392 agora identificam um vencedor individual e três preservam um desfecho sem vencedor. Não é exibida explicação de vitória.

## Exceções preservadas

| Nº do PDF | Texto literal em “Vencedor revisado” | Tratamento |
| --- | --- | --- |
| 0267 | `C · Contenção coletiva` | Sem `winnerId`; preservar como rótulo do resultado e mostrar **Em Analise**. |
| 1213 | `Empate / Vínculo` | Sem `winnerId`; preservar como rótulo do resultado e mostrar **Em Analise**. |
| 1148 | `The Presence Ou empate` | Sem `winnerId`; não converter em vitória de The Presence; preservar como rótulo e mostrar **Em Analise**. |
| 0402 | `voce que escolhe manus` | O texto continua preservado em `sourceOutcome`; por solicitação posterior do usuário, registrar `winnerId: eru-iluvatar` e exibir Eru Ilúvatar com **Em Analise**. A decisão e suas fontes estão documentadas abaixo. |

A introdução do PDF informa que os quatro confrontos de MrCreepyPasta não têm placar, mas as células da coluna “Vencedor revisado” desses duelos indicam Azathoth, Eru Ilúvatar, Hajun e Yog-Sothoth, respectivamente (linhas 0430, 0679, 0955 e 1375). Como o usuário designou a coluna como fonte de verdade, foram importados os quatro valores da coluna; a nota introdutória não os substituiu.

## Decisão pesquisada — PDF #0402

O par `azathoth|eru-iluvatar` originalmente tinha o texto aberto `voce que escolhe manus`. Após o usuário pedir uma decisão, o vencedor escolhido foi **Eru Ilúvatar**. Não existe resultado canônico de um confronto entre franquias diferentes; esta é uma decisão editorial baseada no que os textos de origem descrevem explicitamente.

Na narrativa de *Ainulindalë*, Eru cria os Ainur, apresenta a visão do mundo e fala Eä à existência. A síntese de [Tolkien Gateway — Ainulindalë](https://tolkiengateway.net/wiki/Ainulindal%C3%AB) atribui esses eventos ao capítulo de *The Silmarillion*; a página de [Eru Ilúvatar](https://tolkiengateway.net/wiki/Il%C3%BAvatar) também referencia essa fonte. A análise acadêmica de H. Davis, [“The Ainulindale: Music of Creation”](https://dc.swosu.edu/cgi/viewcontent.cgi?article=1569&context=mythlore), trata a Música como mecanismo cosmogônico.

Em *The Dream-Quest of Unknown Kadath*, Lovecraft descreve Azathoth como um daemon-sultão “no centro de todo o infinito”, fora do universo ordenado e além do tempo ([texto integral no H. P. Lovecraft Archive](https://www.hplovecraft.com/writings/texts/fiction/dq.aspx)). A passagem estabelece uma escala cósmica extrema, mas não afirma que Azathoth sonha toda a realidade nem apresenta um feito de combate direto. Usando os feitos criativos explícitos como critério para esta disputa sem cânone compartilhado, o resultado registrado é Eru Ilúvatar. O campo `sourceOutcome` permanece `voce que escolhe manus` para preservar fielmente a transcrição; o importador aplica a exceção pesquisada à linha 0402.

## Correspondência com fichas preservadas

O catálogo de 54 fichas não foi alterado. A importação usa aliases explícitos para variações de grafia presentes no PDF: `Primeiro Firmamento` → `O Primeiro Firmamento`; `Morte dos Perpétuos` → ficha `A Morte` (ID `a-morte`); `Leviatã de The Unwritten` → ficha `Leviatã`; `Lúcifer Morningstar` → `Lucifer`; `Sr. Mxyzptlk` → `Senhor Mxyzptlk`; `Tenchi (forma superior)` → `Kami Tenchi`; `Irmãos Morte` → `Os Irmãos Morte`; `SCP-001 (Swann)` → ficha `SCP-001 (S. Andrew Swann)`; `MrCreepyPasta` → `Sr. Creepypasta`. Variações de acento, pontuação e o complemento entre parênteses em `Monitor Primordial (Overvoid)` são normalizadas apenas para localizar a ficha correspondente.

Em alguns casos a categoria usada pela tabela do PDF diverge do universo registrado na ficha (notadamente A Morte, Leviatã e Hajun). A categoria da linha é mantida como metadado de origem; as fichas e sua classificação não são regravadas. O importador encerra com erro se encontrar participante sem ficha, dupla repetida, vencedor que não esteja entre os participantes ou contagens inesperadas.
