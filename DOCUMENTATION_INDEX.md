# Documentação central — Moku + Tsunagu

**Fonte única de verdade documental:** este repositório Moku. O repositório Tsunagu mantém README/NOTICE próprios e encaminhamentos curtos.

## Direção atual

Nova linhagem limpa baseada exatamente nos SHAs oficiais Moku v0.17.0 e Tsunagu v0.10.0. Os forks antigos permanecem preservados e servem como fonte de código, histórico, testes, decisões e funcionalidades a avaliar.

## Leitura obrigatória para continuar

1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — estado e próxima ação concreta.
2. [docs/PROJECT_EXECUTION_PLAN.md](docs/PROJECT_EXECUTION_PLAN.md) — ordem operacional, status de cada etapa, gates e regra de não avançar com falhas.
3. [PROJECT_READINESS_MATRIX.md](PROJECT_READINESS_MATRIX.md) — resumo dos estados.
4. [docs/CLEAN_REBUILD_MASTER_PLAN.md](docs/CLEAN_REBUILD_MASTER_PLAN.md) — estratégia e prioridades gerais.
5. [docs/CLEAN_REBUILD_FEATURE_CATALOG.md](docs/CLEAN_REBUILD_FEATURE_CATALOG.md) — catálogo priorizado e separação entre recursos antigos, perdas e futuro.
6. [docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) — inventário detalhado item por item.
7. [docs/LOST_FEATURES_RECOVERY.md](docs/LOST_FEATURES_RECOVERY.md) — matriz de comparação e recuperação; não declarar perda sem evidência.
8. [docs/FUTURE_FEATURES_BACKLOG.md](docs/FUTURE_FEATURES_BACKLOG.md) — ideias futuras e candidatos ainda não aprovados.
9. [docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md) — reconhecimento do upstream e aceite das reconstruções.
10. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — contexto técnico permanente.
11. [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](USER_FEEDBACK_AND_REMEDIATION_PLAN.md) — decisões e requisitos confirmados.
12. [docs/EXECUTION_LOG.md](docs/EXECUTION_LOG.md) — histórico cronológico append-only com evidências, decisões, SHAs, testes, falhas e artefatos.
13. [docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md](docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md) — prompt curto de continuidade entre conversas.

## Documentos ativos e suas funções

| Documento | Responsabilidade |
|---|---|
| CURRENT_HANDOFF.md | Snapshot, estado atual e próxima ação. |
| docs/PROJECT_EXECUTION_PLAN.md | Fonte de verdade da ordem, status e gates de execução. |
| PROJECT_READINESS_MATRIX.md | Resumo do estado, sempre subordinado ao plano de execução. |
| docs/CLEAN_REBUILD_MASTER_PLAN.md | Estratégia e prioridades gerais. |
| docs/CLEAN_REBUILD_FEATURE_CATALOG.md | Classificação resumida e links entre inventário, recuperação e futuro. |
| docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md | Descrição item a item e evidências técnicas. |
| docs/LOST_FEATURES_RECOVERY.md | Comparação entre fork antigo e upstream para identificar o que realmente precisa ser recuperado. |
| docs/FUTURE_FEATURES_BACKLOG.md | Ideias futuras e candidatos técnicos ainda não aprovados. |
| docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md | Critérios de reconhecimento e aceite. |
| PROJECT_CONTEXT.md | Contexto técnico permanente. |
| USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Decisões e requisitos confirmados. |
| docs/EXECUTION_LOG.md | Registro cronológico de decisões, alterações, comandos, testes e artefatos. |
| docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Instruções de continuidade curtas. |

## Referências históricas e técnicas

- docs/audits/ — três auditorias técnicas extensas.
- docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md — avaliação manual do upstream 0.17.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md — histórico do trabalho na linhagem antiga.
- docs/UPSTREAM_017_STAGED_PORT_PLAN.md — estratégia histórica de port seletivo; não sobrepor às prioridades atuais.
- docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md — proveniência, extensões e idiomas.
- docs/adr/0001-repository-scoped-extension-identity.md — decisão técnica de identidade que deve ser reconciliada com os SHAs fixos antes de migrations.
- USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md e docs/archive/ — evidências históricas; consultar quando um item específico exigir.

## Regra documental

Registrar separadamente o que existe no fork antigo, o que está integrado, o que já existe no upstream, o que precisa ser reconstruído e o que é futuro. Não declarar recurso completo apenas pela existência de um arquivo. Se documentos divergirem, conferir o código e a branch reais, depois corrigir os documentos antes de avançar.
