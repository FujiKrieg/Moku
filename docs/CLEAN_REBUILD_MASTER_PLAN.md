# Plano mestre — reconstrução limpa de Moku + Tsunagu

**Data:** 31/12/2026  
**Status:** estratégia aprovada para planejamento. Os novos repositórios ainda não foram criados e nenhuma implementação desta reconstrução começou.  
**Documentação canônica:** este repositório Moku; o novo Tsunagu terá somente encaminhamentos curtos para os documentos compartilhados.

## 1. Decisão e objetivo

Criar uma nova linhagem dos forks próprios a partir de versões oficiais fixas, em vez de continuar acumulando adaptações na linhagem atual.

Bases de origem propostas e verificadas no GitHub:

- **Moku oficial v0.17.0:** SHA **6f758488e7a35f3d4c73833fbff3936e0e3f180b** — [tag oficial](https://github.com/moku-project/Moku/tree/v0.17.0).
- **Tsunagu oficial v0.10.0:** SHA **d96c6b3d7870b5c2ce3eb73903a866d5794f537c** — [tag oficial](https://github.com/moku-project/Tsunagu/tree/v0.10.0).

A origem dos novos projetos deve ser exatamente esses SHAs, não o HEAD móvel de main. Qualquer mudança da base exigirá decisão registrada.

### O que significa reconstrução limpa

- Criar novos repositórios próprios a partir dos snapshots oficiais fixos.
- Manter o código original reconhecível, com adaptações pequenas, identificáveis e testadas.
- Validar a base original antes de acrescentar funcionalidades próprias.
- Reimplementar recursos antigos sobre contratos limpos, aproveitando código anterior apenas depois de revisão.
- Usar os projetos antigos como referência e arquivo de engenharia, não como base a ser copiada em massa.

Não significa reescrever Moku/Tsunagu inteiros do zero, nem apagar o trabalho anterior.

## 2. Por que mudar a linhagem

O usuário relata que o Setup Moku Test 0.17.3 ainda apresenta rollback/reapresentação de páginas. O candidato passou pela CI, mas não recebeu aceite funcional. Portanto, a CI não fecha o defeito.

Evidências do candidato antigo:
- Moku candidato/Setup: **2b4887617fafa06d715d9c2603bb64db6d939f99**.
- Tsunagu empacotado: **296015172b9d55404c51c20244ed03c43e743aa2**.
- Setup: Moku-Test_0.17.3_x64-setup.exe.
- SHA-256: **55e32271932c4ed8ac01837ac4d2e0ead2a7de8f683a6732fcf308565d6ae70e**.
- Moku frontend: 640/640; Rust Windows: 13/13; Tsunagu CI aprovada; Setup gerado e checksum verificado.
- Resultado manual informado pelo usuário: rollback ainda acontece; leitor não aceito.

O candidato 0.17.3 incluiu vários ports e adaptações (PageTurn, NovelPages, mapeamento de capítulos, progresso/retomada, seek Double, navegação de borda, comportamento do Long Strip, fit do DoubleViewer e fechamento/flush). Nenhuma dessas mudanças será copiada automaticamente para a nova linhagem. Primeiro é necessário saber se o rollback já existe na base oficial limpa ou se foi introduzido por alguma adaptação antiga.

## 3. Destino dos projetos antigos

Os repositórios antigos permanecem preservados e consultáveis:

- [mYagoSec/Moku](https://github.com/mYagoSec/Moku)
- [mYagoSec/Tsunagu](https://github.com/mYagoSec/Tsunagu)

Servem como referência para recuperar:
- funcionalidades próprias e comportamentos aprovados;
- componentes, algoritmos, testes e commits;
- decisões arquiteturais, ADRs, diagnósticos e medições;
- contratos de banco, APIs, extensões, identidade e Sync;
- tentativas que falharam e as razões conhecidas.

Não transportar milhares de commits, copiar pastas inteiras sem análise ou importar bugs antigos. Cada recurso será classificado como: manter nativo do 0.17, reconstruir, adaptar/reutilizar depois de revisão, investigar, não recuperar ou aguardar decisão.

Nesta fase, não apagar, renomear, arquivar ou alterar branches dos repositórios antigos.

## 4. Regras inegociáveis

1. Qualidade e integridade antes da velocidade de entrega.
2. Validar Moku 0.17.0 + Tsunagu 0.10.0 sem adaptações antes de modificar funcionalidade.
3. Reproduzir um problema antes de escolher sua causa ou solução.
4. Nunca tratar CI verde como aceite visual, funcional ou de persistência.
5. Não copiar bugs nem soluções experimentais do fork antigo cegamente.
6. Projetar primeiro identidade, idioma e proveniência antes de ampliar as telas que dependem deles.
7. Usar fixtures sintéticas e perfis isolados; não usar bancos reais como laboratório.
8. Separar requisito confirmado, observação manual, hipótese, decisão técnica e ideia futura.
9. Trabalhar uma frente de cada vez, com critérios objetivos de saída.
10. Não começar uma fase dependente enquanto o gate anterior estiver aberto.

## 5. Fases e prioridades

### Fase 0 — inventário, especificação e preparação dos novos repositórios
**P0 — pré-condição.**

- Usar CLEAN_REBUILD_FEATURE_CATALOG.md como catálogo central de tudo que foi solicitado, implementado, possivelmente perdido ou planejado.
- Conferir o catálogo contra os três relatórios de auditoria, feedbacks arquivados, código antigo e commits de recursos próprios.
- Separar recursos já presentes nativamente no Moku 0.17 daqueles que precisam ser corrigidos, reconstruídos ou investigados.
- Definir nomes dos novos repositórios, branches de desenvolvimento e regra para sincronizar documentação compartilhada.
- Definir identidade exclusiva de app, diretório de dados, atalhos, nome do Setup e portas/serviços de teste, para coexistir com Moku normal, Moku Test antigo e dados anteriores.
- Definir política de versionamento própria para a nova linhagem.
- Criar uma lista inicial de patches/adaptações permitidos; não começar a implementá-los ainda.

**Saída:** catálogo revisado, matriz de aceite pronta, estratégia de branches/identidade definida e plano de criação aprovado. Nenhuma funcionalidade própria implementada.

### Fase 1 — validar a base oficial limpa
**P0 — bloqueia toda reconstrução.**

Criar builds a partir dos SHAs oficiais sem adaptações funcionais. Instalar em perfil exclusivo e testar a matriz CLEAN_BASE_ACCEPTANCE_MATRIX.md.

Cobrir startup, shutdown, backend, sandbox, extensões, Biblioteca, pesquisa por Source, capítulos, leitor, Single/Double/Long Strip, novels, progresso, retomada, páginas 18/40, bordas entre capítulos, janela redimensionada, backup básico e desempenho frio/quente.

**Regra central do rollback:**
- Se o rollback existir na base oficial, corrigir a causa reproduzida na nova linhagem com patch mínimo e teste de regressão.
- Se não existir na base oficial, comparar o diff do antigo port 0.17.3 e identificar qual adaptação introduziu o comportamento; não importar essa mudança.
- Não transportar automaticamente o reader port antigo como solução.

**Saída:** base limpa aprovada manualmente no Windows, limitações nativas catalogadas e SHAs/artefatos registrados. Se falhar, permanecer nesta fase.

### Fase 2 — corrigir problemas e ajustar o upstream 0.17
**P0.**

Tratar somente problemas que forem reproduzidos ou requisitos claros:
- rollback/replay de páginas;
- seleção de página física incorreta (incluindo 18/40, Single/Double e offset);
- navegação nas bordas entre capítulos e Long Strip;
- retomada/progresso por identidade exata, especialmente novels e variantes;
- persistência ao fechar normalmente ou por Alt+F4;
- barra inferior e controles em janela restaurada/redimensionada;
- comportamento de Fit Width/Height/Screen/Original quando diferente do requisito;
- origem e idioma efetivos no leitor.

O recurso nativo do 0.17 que já estiver correto deve ser mantido, não reimplementado. Uma alteração só entra após ter reprodução, hipótese testável, teste e critério de aceite.

**Saída:** bateria P0 aprovada, CI nos SHAs exatos, Setup isolado e aceite manual do leitor.

### Fase 3 — arquitetura de identidade, idiomas e extensões
**P0/P1 — fundação dos fluxos por Source.**

Desenhar e testar:
- identidade independente de repositório, extensão e Source/variante;
- coexistência de extensões homônimas e com packageName/sourceId iguais entre repositórios;
- runtime ID, artefatos, locks, cache, preferências e cookies isolados;
- proveniência persistente mesmo após remover/arquivar extensão;
- origem histórica desconhecida permanece desconhecida, sem heurística por título ou Source ID isolado;
- PT-BR e EN como variantes explícitas e independentes;
- ALL como filtro agregado próprio, que mostra todas as linguagens que a Source oferece;
- fallback somente para idioma compatível;
- progresso, retomada, capítulo, página, backup e Sync pela variante exata.

Antes de migrations: ADR, fixtures sintéticas, cópia/snapshot, contagens, integridade referencial, rollback e testes de coexistência end-to-end. Nunca usar banco real do usuário.

### Fase 4 — preferência global e navegação por idiomas
**P1 — requisito explícito do usuário.**

Adicionar um controle de idioma na barra da aba Extensions, próximo aos botões de saúde/diagnóstico.

Comportamento:
- preferências globais ordenadas, inicialmente PT-BR e depois EN;
- permitir ativar, desativar e reordenar idiomas;
- o Moku tenta aplicar automaticamente a preferência nas extensões que oferecem configuração nativa;
- extensão sem configuração/filtro nativo não recebe suporte inventado; informar que não suporta;
- manter configuração individual por extensão, acessível pela engrenagem;
- Language=PT-BR mostra apenas PT-BR; EN mostra apenas EN;
- Language=ALL mostra todas as linguagens disponíveis, inclusive fora da preferência global;
- a preferência global define prioridade/configuração padrão, mas não restringe o filtro ALL;
- distinguir filtro agregado ALL de metadado técnico literal lang=all ou desconhecido;
- mostrar idioma/origem reais nos resultados, ficha e capítulos.

### Fase 5 — reconstruir funcionalidades próprias aprovadas
**P1.**

Seguir o catálogo, respeitando dependências. Ordem inicial sugerida:
1. detalhe da obra, Sources e capítulos alternativos/progresso;
2. Biblioteca, pastas, In Library e capas;
3. Global Search, busca por Source, Tags e Quick Add;
4. Popular Right Now;
5. migração individual e em lote;
6. Home, Highlights, ambiência, Heatmap e Activity;
7. extensões, health, credenciais e ações;
8. downloads, automação, trackers, Discord Presence e diagnósticos.

Cada recurso passa por requisito → design/contrato → implementação → teste → CI → Setup → teste manual → correções → aceite. Recursos que já existam bem no 0.17 não são reimplementados.

### Fase 6 — backup, portabilidade e Sync
**P1/P2 — integridade dos dados.**

- manter formatos e compatibilidade existentes;
- round-trip de .mokubackup, .mokuext e .tachibk, respeitando o conteúdo de cada formato;
- preservar IDs, fontes, variantes, capítulos, páginas lidas, progresso, histórico, bookmarks, pastas, tags, capas e preferências;
- obras seguem acessíveis quando extensão não está instalada;
- religação de origem só por correspondência única verificável e confirmação explícita;
- completar posição exata/histórico no .tachibk se ainda faltar;
- manter Sync V1 e ativar V2 só após capabilities bidirecionais e chaves por repositório/variante;
- testar duas instâncias isoladas com IDs locais diferentes.

### Fase 7 — funcionalidades futuras e refinamentos
**P2/P3.**

Somente após as fases essenciais:
- tradução opcional de capítulos, preservando original e permitindo alternar/comparar;
- upscale opcional de páginas, sem sobrescrever originais;
- preparação/preload de capítulos em background, cancelável e limitado;
- cache de páginas em disco após medir I/O e espaço, especialmente em HD externo;
- melhorias na prévia flutuante, após especificação e aprovação;
- scroll horizontal da Biblioteca se ainda necessário;
- Recent Activity compacto/horizontal, após protótipo aprovado;
- notificações Windows e novos provedores de tracking, se desejados.

## 6. Regras de produto que não serão ignoradas

- Não substituir nossa Global Search pela pesquisa global do upstream.
- Preservar edição de capas, Migration, In Library, gerenciamento de pastas e Popular Right Now do fork, conforme catálogo.
- Manter Anime fora da experiência principal conforme decisão anterior, sem apagar código legado por conveniência.
- Priorizar manga, manhwa, HQ e comics; manter novels quando fontes e base suportarem, especialmente PT-BR.
- Não transformar a ambiência local da Home em wallpaper global.
- Não definir ações de menu de contexto sem inventário e decisão do usuário.
- Não fazer mudanças estéticas ou funcionais só por “paridade” sem evidência de benefício ou requisito.

## 7. Política de validação e entrega

- Perfil de teste, AppData, atalhos e diretórios exclusivos para a nova linhagem.
- Não compartilhar banco entre versões de schema incompatíveis.
- Testes automatizados e migrations com fixtures; teste manual em perfil isolado.
- Entregáveis de teste: apenas Setup Windows x64 .exe.
- Cada Setup tem versão exclusiva, manifesto, SHA-256, SHAs exatos e workflow identificável.
- CI, compilação, teste manual e aceite são gates diferentes.
- Não avançar de fase sem o gate anterior aceito.

## 8. Referências históricas

Consultar quando a etapa exigir: UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md, UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md, EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md, ADR-0001 e sua variante histórica, as três auditorias completas, USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md, os documentos arquivados de contexto/feedback e os relatórios antigos do leitor.

## 9. Estado deste plano

- Estratégia de reconstrução limpa alinhada com o usuário.
- Tags oficiais e SHAs-base identificados.
- O catálogo e a matriz de aceitação são os inventários de trabalho.
- Novos repositórios ainda não foram criados.
- Nenhum código funcional foi alterado nesta etapa.
- Nenhum recurso é marcado como perdido confirmado sem comparação.
- Próximo passo: revisar completude do catálogo; depois decidir nomes/branches e criar os novos repositórios a partir dos SHAs oficiais.
