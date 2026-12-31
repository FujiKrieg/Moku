# Plano staged — substituições do Moku upstream 0.17

**Status:** plano aprovado; a próxima etapa funcional é o leitor.

## Princípios
1. Trazer comportamento/implementação oficial antes de aperfeiçoar; não transformar a primeira etapa em refatoração do leitor antigo.
2. Trabalhar uma área por vez.
3. Classificar cada recurso como copiar do upstream, preservar do fork, não copiar ou avaliar depois.
4. Adaptar APIs/identidades por um adapter pequeno e isolado; não trocar silenciosamente o contrato das fontes, variantes, obras ou proveniência.
5. Se a cópia exigir redesenho arquitetural amplo, parar e documentar o bloqueio para decisão.
6. CI, Setup e teste manual são gates diferentes.

## Etapa 1 — Leitor oficial 0.17
**Objetivo:** substituir o leitor antigo do fork pela implementação e comportamento do leitor oficial 0.17, incluindo componentes, estado, navegação e dependências necessárias.

Não corrigir o leitor antigo como solução principal; não alterar o comportamento oficial por preferência; não importar bugs antigos do fork como bugs do upstream; não reescrever identidade de capítulo/fonte.

Identificar diferenças de API, identidade source/chapter, progresso, retomada e provenance. Criar somente o adapter necessário, mantendo-o fora do núcleo upstream quando possível.

**Único defeito relatado:** o seletor de páginas pode escolher um índice e abrir página anterior/posterior em vez do alvo. Não inventar outros defeitos.

**Saída:** CI nos SHAs exatos, Setup Windows x64 exclusivo (próximo PATCH 0.17.3), manifesto/checksum verificados e build pronta para teste do usuário. Corrigir somente falhas reproduzidas e relatadas; avançar após aceite.

## Etapa 2 — Biblioteca
Trazer carregamento/renderização, fluidez, organização e comportamento de capas/cache do upstream. Preservar Migration, botão/semântica In Library, gerenciamento de pastas, identidade da variante salva e demais fluxos aprovados. Se a capa já estiver cacheada na Biblioteca, abrir a ficha deve reutilizá-la imediatamente, sem refetch desnecessário. Medir cache frio/quente e evitar preloads ilimitados.

## Etapa 3 — Página/ficha da obra
Trazer progresso por obra e por capítulo; agrupamento de versões alternativas com quantidade e expansão/seleção; apresentação de fonte/idioma. Preservar idioma real dos capítulos (PT-BR/EN/ALL) e contagem total próxima da ordenação caso não venham com o componente copiado.

## Etapa 4 — Extensions e Sources
Trazer carregamento rápido mesmo com obras salvas, configuração individual pela engrenagem, filtros por idioma, navegação por Source e apresentação de obras/fontes salvas sem exigir abrir a extensão. Não trocar identidade composta do fork por package#sourceId sem adapter e testes.

## Etapa 5 — Idiomas, variantes e proveniência
Validar PT-BR/EN/ALL em busca, ficha, Biblioteca, capítulos, leitor, progresso, retomada, backup e Sync. Uma variante não pode ser confundida com outra. ALL abrange variantes habilitadas sem ocultar EN explícito.

## Etapa 6 — Recuperação de regressões confirmadas
Usar docs/LOST_FEATURES_RECOVERY.md. Só marcar como perdida uma função após comparação de código/build ou relato/reprodução. Não remover recursos que já são melhores no fork.

## Etapa 7 — Backlog futuro
Usar docs/FUTURE_FEATURES_BACKLOG.md. Priorizar somente depois das substituições e da recuperação.

## Ciclo obrigatório por etapa
1. Confirmar branches/SHAs.
2. Registrar escopo e classificação.
3. Implementar somente a etapa ativa.
4. Executar testes/CI e registrar resultados exatos.
5. Gerar somente Setup Windows x64 e conferir versão/manifesto/SHA-256.
6. Entregar para teste manual.
7. Corrigir somente problemas relatados/reproduzidos.
8. Avançar após validação e atualização do handoff/matriz.

## Não copiar nesta sequência
Global Search, edição de capas, Migration, In Library/folder picker e Popular Right Now do fork. Manter prévia flutuante inalterada. O menu de contexto do botão direito exige inventário e decisão do usuário.
