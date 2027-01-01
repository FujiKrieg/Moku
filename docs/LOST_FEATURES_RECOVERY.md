# Recursos antigos a preservar e possíveis perdas — Moku + Tsunagu

**Estado:** investigação aberta. Nenhum recurso está classificado como perda confirmada na nova linhagem enquanto a comparação funcional com os SHAs oficiais não for concluída.

## Como interpretar

Há três perguntas diferentes:
1. O recurso existia no fork antigo?
2. O recurso já existe na base oficial Moku 0.17.0/Tsunagu 0.10.0?
3. Se não existir no upstream, precisa ser reconstruído nesta nova linhagem?

Encontrar código antigo responde apenas à primeira pergunta. Encontrar um componente não prova integração completa. Um item só recebe o estado **PERDA CONFIRMADA / RECONSTRUIR** depois de comparar a implementação antiga com a base oficial, validar o escopo desejado e registrar evidência.

## Recursos do fork antigo já mapeados

O inventário detalhado é a lista canônica e deve continuar sendo atualizado item por item. Os principais grupos com evidência de implementação ou código parcial são:

| Grupo | Recursos antigos mapeados | Referência |
|---|---|---|
| Idiomas e Extensions | PT-BR/EN/ALL, catálogo de variantes, preferências por Source, credenciais, health, repositórios, acervo e identidade/proveniência | Inventário §1 |
| Backup e restore | Importação Suwayomi, obras sem extensão, .mokubackup, .mokuext, snapshots e Sync | Inventário §2 |
| Busca e descoberta | Global Search, Popular Right Now, busca por Source, filtros e Tags AND/OR | Inventário §3 |
| Home e histórico | Hero, pins, ambiência, Highlights parcialmente integrados, Recent Activity, Heatmap, detalhes diários/mensais, estatísticas e histórico | Inventário §4 |
| Biblioteca | Pastas, abas, filtros, sete ordenações, ações em lote, capas, cache e diagnósticos | Inventário §5 |
| Ficha e capítulos | Múltiplas Sources, alternativas, lacunas, progresso por variante, capas e atualização de capítulos | Inventário §6 |
| Leitor e novels | Single/Double/Long Strip, presets, ajustes, zoom, seek, progresso, retomada, novels e arquivos locais | Inventário §7 |
| Migração | Migração individual/em lote, revisão de candidatos e retomada de jobs | Inventário §8 |
| Operação e integrações | Downloads, CBZ, automação, AniList, MyAnimeList, Discord Rich Presence, FlareSolverr, Sync e diagnósticos | Inventário §§9–10 |

## Itens parciais ou que não devem ser apresentados como concluídos

- Home Highlights: helpers/configuração existem, mas a integração com o Hero visível precisa ser comprovada.
- Importação/exportação de página exata e histórico: os campos existem no formato Suwayomi, mas o fluxo antigo consultado não os aplica integralmente.
- Alguns recursos de desempenho/cache estão implementados em módulos distintos; o fluxo completo precisa de validação integrada.
- Outros estados parciais estão descritos no inventário e nas auditorias. Preservar a classificação original até concluir o teste.

## Matriz de perda — preencher após comparação com o upstream

| Recurso | Fork antigo | Upstream 0.17.0/0.10.0 | Nova linhagem | Evidência | Decisão |
|---|---|---|---|---|---|
| Cada item do inventário | Conferir item a item | Pendente de reconhecimento | Não implementado | Caminho/commit/teste | Preservar, adaptar, reconstruir ou manter nativo |

Não preencher a coluna de perda por suposição. Recursos que já existiam no upstream não são perdas. Recursos que estavam apenas parcialmente ligados no fork antigo devem permanecer parciais, mesmo que sejam desejáveis.

## Fontes obrigatórias para fechar esta matriz

- docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md
- docs/audits/1 SUWAYOMI_FULL_ARCHITECTURE_AUDIT.md
- docs/audits/2 MOKU_TSUNAGU_FULL_ARCHITECTURE_AUDIT.md
- docs/audits/3 SUWAYOMI_MOKU_TSUNAGU_CORRELATION.md
- USER_FEEDBACK_AND_REMEDIATION_PLAN.md
- docs/EXECUTION_LOG.md
- Histórico de commits dos dois forks antigos
- Código e testes nos SHAs oficiais fixos

A matriz permanece aberta até que todas as linhas tenham sido reconciliadas ou explicitamente marcadas como não confirmadas.
