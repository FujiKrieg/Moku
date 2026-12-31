# Decisões e requisitos ativos do usuário — Moku + Tsunagu

**Atualizado:** 31/12/2026. Este arquivo contém decisões confirmadas; ideias e hipóteses ficam separadas no backlog.

## Estratégia upstream
A primeira substituição funcional será o leitor do Moku oficial 0.17, trazendo sua implementação e comportamento como um todo. Não continuar corrigindo o leitor antigo do fork como estratégia principal. Fazer apenas compatibilidade mínima e isolada com os contratos do fork, sem alterar o comportamento oficial por iniciativa própria.

**Único defeito relatado no leitor oficial 0.17:** a seleção no seletor de páginas pode abrir uma página vizinha em vez do alvo. Não atribuir ao oficial relatos antigos do leitor do fork sem reprodução.

Ordem aprovada: docs/UPSTREAM_017_STAGED_PORT_PLAN.md.

## Recursos do fork que devem ser preservados
- **Global Search:** a implementação do fork é considerada muito melhor; não copiar a busca global oficial.
- **Edição de capas:** manter a implementação do fork.
- **Migração de obras:** preservar botão e fluxo atuais.
- **In Library:** abrir janela de gerenciamento com obra e pastas selecionadas; permitir remover de uma pasta ou adicionar em outra. Não adicionar/remover imediatamente ao clicar.
- **Pastas da Biblioteca:** preservar o seletor/gerenciamento atual.
- **Popular Right Now:** manter a versão atual, considerada melhor que a oficial.
- **Prévia flutuante:** manter sem mudanças agora; avaliar rapidez/barra de progresso só posteriormente.
- **Menu de contexto do botão direito:** distinguir da engrenagem da extensão e da prévia; inventariar ações e consultar o usuário antes de alterar.

## Comportamentos upstream aprovados
- Biblioteca fluida e com capas reaproveitadas/cacheadas ao abrir a ficha.
- Barra de progresso por obra e por capítulo.
- Agrupamento de versões alternativas de capítulos, com quantidade e expansão para escolher.
- Extensions/Sources com carregamento rápido mesmo com obras salvas, configuração individual por extensão e filtros de idioma.
- Identificação de idioma real nos capítulos e contagem total no topo se não vierem com a implementação copiada.

A aprovação é específica aos itens listados; não autoriza copiar toda tela/menu do upstream indiscriminadamente.

## Contrato multilíngue
- PT-BR retorna/salva apenas PT-BR.
- EN retorna/salva apenas EN.
- ALL abrange todas as variantes habilitadas, inclusive PT-BR e EN, sem esconder a opção explícita EN.
- Salvar PT-BR não marca EN como salva, e vice-versa. PT-BR, EN e ALL podem ser entradas independentes.
- Preservar identidade/proveniência em busca, ficha, Biblioteca, capítulos, leitor, progresso, retomada e Sync.

## Método de validação
A cada etapa: substituir/portar → compilar e CI → gerar Setup → teste do usuário → corrigir somente o que for relatado e reproduzido → validar → avançar. CI não é aceite funcional.

## Preservação e segurança
Não alterar main/upstream, PRs, instalações normais, bancos reais, backups originais ou extensões de terceiros sem autorização. Não mesclar experimentos sem aprovação. Não apagar dados para limpar o ambiente.

## Inventário sem memória exaustiva
O usuário não precisa enumerar tudo que existiu, regrediu ou foi planejado. Reconstruir primeiro a lista usando commits, versões aprovadas, documentos históricos, código e evidências. Perguntar só diante de conflito real, ausência de evidência ou decisão pessoal de prioridade.


## Registro de implementação — leitor oficial 0.17 (31/12/2026)

Primeira fatia funcional do novo ciclo:
- Importado o helper oficial `src/lib/components/media/manga/lib/pageTurn.svelte.ts` do upstream SHA `6f758488e7a35f3d4c73833fbff3936e0e3f180b`.
- O fork agora usa o controlador oficial em `PageView.svelte` para animação de página única e virada de spreads. Foram removidos os loops RAF equivalentes mantidos inline.
- Preservados o modelo de URLs/capítulos source-scoped, `pageGroupSourceKey`, Guards de transição, lógica de spreads e contratos Tsunagu; nenhum backend foi alterado.
- CI exato Moku SHA `708ef8da0ff245aee0ff196a1644934a2cc5ca5c`: Desktop run `52945154449` success; Windows Rust run `52945154458` success (13/13).
- Status: **parcial**. Sem Setup nem validação manual; não declarar leitor completo ou etapa aceita.
