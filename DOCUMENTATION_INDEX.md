# Documentação central — Moku + Tsunagu

**Fonte única de verdade documental:** este repositório Moku. O repositório Tsunagu mantém README/NOTICE próprios e encaminhamentos curtos.

## Direção atual

A estratégia de base de código da nova linhagem ainda precisa ser confirmada: os documentos anteriores registram os SHAs oficiais Moku v0.17.0/Tsunagu v0.10.0, enquanto o baseline aprovado do próprio fork é usado para auditar as perdas históricas. Não confundir a base usada para medir rollback com a base escolhida para iniciar implementação.

Os forks antigos permanecem preservados como fonte de código, histórico, testes, decisões e funcionalidades a recuperar.

## Escopo aprovado do produto

- [docs/USER_APPROVED_COMPLETE_FEATURE_LIST.md](docs/USER_APPROVED_COMPLETE_FEATURE_LIST.md) — lista mestra linear com 217 funcionalidades numeradas individualmente, descrição e comportamento esperado; referência principal para revisão do usuário e planejamento posterior.
- [docs/USER_APPROVED_PRODUCT_SCOPE.md](docs/USER_APPROVED_PRODUCT_SCOPE.md) — resumo consolidado do escopo do produto.
- [docs/USER_APPROVED_FUNCTIONAL_SPECIFICATION.md](docs/USER_APPROVED_FUNCTIONAL_SPECIFICATION.md) — especificação funcional complementar, com contratos, limites e decisões que não devem ser presumidas.

## Leitura obrigatória para continuar

1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — estado atual e próxima ação.
2. [docs/USER_APPROVED_COMPLETE_FEATURE_LIST.md](docs/USER_APPROVED_COMPLETE_FEATURE_LIST.md) — revisão obrigatória do conjunto de 217 funcionalidades antes de planejar implementação.
3. [docs/USER_APPROVED_FUNCTIONAL_SPECIFICATION.md](docs/USER_APPROVED_FUNCTIONAL_SPECIFICATION.md) — contratos e limites funcionais complementares.
4. [docs/PROJECT_EXECUTION_PLAN.md](docs/PROJECT_EXECUTION_PLAN.md) — ordem operacional, estados e gates.
5. [PROJECT_READINESS_MATRIX.md](PROJECT_READINESS_MATRIX.md) — resumo dos estados.
6. [docs/FORK_ROLLBACK_FEATURE_AUDIT.md](docs/FORK_ROLLBACK_FEATURE_AUDIT.md) — marcos Git e auditoria histórica das versões do próprio fork.
7. [docs/LOST_FEATURES_RECOVERY.md](docs/LOST_FEATURES_RECOVERY.md) — recursos implementados depois do baseline e desaparecidos no rollback.
8. [docs/FUTURE_FEATURES_BACKLOG.md](docs/FUTURE_FEATURES_BACKLOG.md) — somente funcionalidades nunca implementadas em qualquer versão histórica; conferir commits antes de classificar.
9. [docs/CLEAN_REBUILD_MASTER_PLAN.md](docs/CLEAN_REBUILD_MASTER_PLAN.md) — estratégia geral.
10. [docs/CLEAN_REBUILD_FEATURE_CATALOG.md](docs/CLEAN_REBUILD_FEATURE_CATALOG.md) — ordem e classificação resumida.
11. [docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) — inventário item a item.
12. [docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md) — reconhecimento/aceite da base de código escolhida.
13. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — contexto técnico permanente.
14. [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](USER_FEEDBACK_AND_REMEDIATION_PLAN.md) — decisões e requisitos confirmados.
15. [docs/EXECUTION_LOG.md](docs/EXECUTION_LOG.md) — histórico cronológico, evidências, decisões, SHAs, testes e artefatos.
16. [docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md](docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md) — prompt curto de continuidade; orienta continuar pela Fase 0, não começar implementação.

## Documentos ativos e suas funções

| Documento | Responsabilidade |
|---|---|
| CURRENT_HANDOFF.md | Snapshot, estado atual e próxima ação. |
| docs/USER_APPROVED_PRODUCT_SCOPE.md | Escopo único do produto pedido/aprovado pelo usuário, independente do estado de implementação. |
| docs/PROJECT_EXECUTION_PLAN.md | Fonte de verdade da ordem, estado e gates de execução. |
| PROJECT_READINESS_MATRIX.md | Resumo do estado, subordinado ao plano. |
| docs/FORK_ROLLBACK_FEATURE_AUDIT.md | Linha do tempo, SHAs, diffs e auditoria de rollback do próprio fork. |
| docs/LOST_FEATURES_RECOVERY.md | Funcionalidades que existiam em versões posteriores do próprio fork e desapareceram no rollback. |
| docs/FUTURE_FEATURES_BACKLOG.md | Funcionalidades que nunca chegaram a ser implementadas em qualquer versão histórica. |
| docs/CLEAN_REBUILD_MASTER_PLAN.md | Estratégia e prioridades gerais. |
| docs/CLEAN_REBUILD_FEATURE_CATALOG.md | Classificação resumida e links entre inventário, perdas e futuro. |
| docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md | Descrição item a item e evidências técnicas. |
| docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md | Critérios de reconhecimento e aceite da base escolhida. |
| PROJECT_CONTEXT.md | Contexto técnico permanente. |
| USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Decisões e requisitos confirmados. |
| docs/EXECUTION_LOG.md | Registro cronológico append-only. |
| docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Prompt curto de continuidade entre conversas. |

## Referências históricas e técnicas

- docs/audits/ — três auditorias técnicas extensas.
- docs/CHAT_HISTORY_REVIEW_2026-12-30.md — revisão do histórico e registro dos SHAs do Test #28.
- docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md — avaliação manual do upstream 0.17.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md — histórico do trabalho na linhagem antiga.
- docs/UPSTREAM_017_STAGED_PORT_PLAN.md — estratégia histórica de port seletivo; não sobrepor às prioridades atuais.
- docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md — proveniência, extensões e idiomas.
- docs/adr/0001-repository-scoped-extension-identity.md — decisão de identidade a reconciliar com a base escolhida antes de migrations.
- USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md e docs/archive/ — evidências históricas.

## Regra documental

Registrar separadamente: o que existia no baseline do fork, o que foi implementado depois, o que desapareceu após rollback, o que ficou parcial/não aceito, o que nunca foi implementado e o que já existe nativamente na base escolhida. Não usar a comparação com o upstream para definir perdas do rollback. Não declarar recurso completo pela existência de arquivo. Se documentos divergirem, conferir o código, os commits e os testes reais antes de avançar.
