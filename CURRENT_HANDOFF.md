# Moku + Tsunagu — handoff atual

**Atualizado:** 31/12/2026  
**Foco:** substituição staged pelo Moku upstream 0.17, começando pelo leitor. A documentação compartilhada está centralizada em mYagoSec/Moku.

## Estado verificado
| Item | Estado |
|---|---|
| Branch Moku | integration/upstream-017-reader-port-20261230 |
| HEAD atual Moku (reader port + provenance + CI) | e73832641f43f4521701d3c4deafca0c616896b0 |
| Commit de limpeza documental Moku | c65841e1cd29f36c2f1476fbcd84a472d0be2f34 |
| SHA do código Moku no Setup 0.17.2 | ec582d6fda1347aca4c7f9a31cb616e6e88227d7 |
| Branch Tsunagu | integration/upstream-017-reader-port-20261230 |
| Commit de limpeza documental Tsunagu | 8122dcb3981fb39921c6fdca00e929cc17c45450 |
| SHA do código Tsunagu no Setup 0.17.2 | 296015172b9d55404c51c20244ed03c43e743aa2 |
| Setup | Moku-Test_0.17.2_x64-setup.exe |
| Workflow Setup | 52924743080 — success |
| SHA-256 | b0e4f4dc3847c39abdb3bab6753992f5d7a9ea5edb76b788fd6ac816a7f995c3 |
| Aceite funcional | Setup 0.17.2 sem aceite presumido; novos blocos do leitor passaram CI até SHA e7383264, mas ainda não foram instalados/testados manualmente |
| Próximo PATCH | 0.17.3; 0.17.2 já foi consumido |

Os commits de limpeza acima foram aplicados nas branches de integração. Os SHAs funcionais empacotados no Setup são distintos dos commits documentais. Revalidar os heads antes de agir.

## Decisão principal
A primeira substituição funcional continua sendo o **leitor completo do Moku oficial 0.17**. O port está em andamento: `PageTurn` oficial controla animações Single/Double; `NovelPages` oficial controla paginação e geometria de novels; a retenção limitada de capítulos do novel foi portada; o progresso e rótulos de fonte/idioma foram alinhados à identidade exata do capítulo. O Long Strip mantém guards source/chapter-aware do fork. Isso ainda é um port parcial, não a substituição completa. Não continuar corrigindo o leitor antigo como estratégia principal; concluir a comparação funcional do restante.

**Único defeito relatado no leitor oficial 0.17:** selecionar uma página no seletor (por exemplo, 18 ou 40) pode abrir uma página vizinha/anterior/posterior. Não atribuir ao oficial os relatos antigos do leitor do fork sem reprodução.

## Ordem
1. Leitor oficial 0.17.
2. Biblioteca, preservando fluxos próprios aprovados.
3. Página/ficha da obra.
4. Extensions e Sources.
5. Idiomas, variantes, identidade e proveniência ponta a ponta.
6. Recuperação de recursos comprovadamente perdidos.
7. Backlog futuro, conforme prioridade.

Detalhes: [docs/UPSTREAM_017_STAGED_PORT_PLAN.md](docs/UPSTREAM_017_STAGED_PORT_PLAN.md).

## Preservações obrigatórias
- Global Search do fork.
- Edição/alteração de capas do fork.
- Migração de obras e seu botão/fluxo.
- In Library: abrir janela de gerenciamento com obra e pastas selecionadas; permitir remover de uma pasta ou adicionar em outra, sem ação imediata ao clicar.
- Gerenciamento/seletor de pastas da Biblioteca.
- Popular Right Now atual.
- Prévia flutuante sem mudanças por enquanto.
- Menu de contexto do botão direito: inventariar ações e consultar o usuário antes de alterar.

## Método
Portar/substituir uma área → executar testes/CI → gerar Setup Windows x64 → usuário testa → corrigir problemas relatados/reproduzidos → validar → avançar. CI não equivale a aceite funcional. Não criar lista de bugs hipotéticos.

## Limites
Trabalhar somente nas branches indicadas; não tocar em main/upstream, dados locais, bancos reais, backups ou extensões de terceiros; não mesclar PRs sem autorização; não declarar validação sem evidência. Comunicação em português do Brasil.


## Atualização de execução — PageTurn oficial integrado (31/12/2026)

- Moku HEAD da branch de integração: `708ef8da0ff245aee0ff196a1644934a2cc5ca5c`. Tsunagu continua sem mudança funcional nesta fatia; branch de integração `8122dcb3981fb39921c6fdca00e929cc17c45450`.
- Portado sem alteração funcional o arquivo upstream `src/lib/components/media/manga/lib/pageTurn.svelte.ts`, do Moku oficial 0.17 SHA `6f758488e7a35f3d4c73833fbff3936e0e3f180b`.
- `PageView.svelte` agora usa `PageTurn` para peel Single e flip Double/boundary. Foram removidas as animações RAF duplicadas inline. Mantidos o cálculo/seleção de spreads, resolução/decode das URLs, chave de grupo source-aware do fork, guards de transição e IDs exatos dos capítulos.
- Moku Desktop Validation run `52945154449` (#1568): success no SHA exato; diagnósticos Svelte/TypeScript, traduções, testes unitários e build frontend passaram.
- Windows Rust Validation run `52945154458` (#467): success no SHA exato; `13 passed; 0 failed`.
- Sem testes locais ou visuais no PC nesta fatia. Não foi gerado Setup; não houve aceite manual; PR #2 continua draft/open e sem merge. Etapa 1 permanece em progresso até concluir a paridade do leitor oficial, adaptar contratos restantes e passar por Setup/manual acceptance.


## Atualização de execução — novels, identidade exata e progresso (31/12/2026)

- Moku HEAD: `e73832641f43f4521701d3c4deafca0c616896b0`; PR #2 continua open/draft e sem merge; base `work/windows-desktop`.
- Portados `NovelPages` do upstream 0.17 e sua utilização em `NovelReader.svelte`; os cálculos inline de coluna/página foram substituídos pela API oficial. O novel também retém até dois capítulos em cada lado do capítulo visível e compensa a posição visual ao podar segmentos.
- A retomada de novel passou a ler `readingProgress` do capítulo source-scoped exato, não a consultar progresso media-wide e depois filtrar. `mapChapter` preserva o progresso vindo do DataLoader por capítulo.
- Depois de salvar progresso em manga e novel, a resposta confirmada atualiza somente a linha da cache de capítulos cujo ID coincide exatamente com `saved.chapterId`. O helper `applySavedChapterProgress` centraliza essa regra e tem testes para duas variantes com o mesmo número de capítulo e IDs diferentes.
- O overlay de erro do leitor manga e o cabeçalho de novels identificam a fonte/idioma pelo `Chapter.sourceId` efetivo e pela resolução source-aware; não presumem a fonte ativa/principal quando há alternativas.
- Moku Desktop Validation run `52949106575` (#1577), SHA `e73832641f43f4521701d3c4deafca0c616896b0`: success. Diagnósticos Svelte/TypeScript: 0 erros, 41 warnings; traduções passaram; testes unitários: 624/624, incluindo os dois novos testes de atualização de progresso por ID exato; build frontend de produção passou.
- Windows Rust Validation run `52949106795` (#476), SHA `e73832641f43f4521701d3c4deafca0c616896b0`: success; 13/13 testes.
- A CI de `d3cf7fe0017cd1ce4b3057b6f749cb7af89da6d0` também passou nos dois workflows; o SHA anterior `1972a74f2ee6b8f0866868ec899364b143d5fb66` teve um erro TS remanescente (`along` não encontrado) e foi corrigido em `d3cf7fe`.
- Sem teste local/visual/runtime no PC, sem novo Setup e sem aceite funcional. O próximo PATCH permanece 0.17.3; não consumido. Etapa 1 continua em progresso.
- A revisão do seletor de página não justificou uma alteração semântica ainda: em Double, o alvo físico pode ser representado pelo início do spread; a reclamação original não identificou claramente o modo/caminho. O gate precisa de teste manual direcionado, sem confundir com a regressão Long Strip independente.
- Nenhuma mudança no backend Tsunagu, na branch estável, em main/upstream, bancos, backups, instalação normal ou extensões de terceiros.
