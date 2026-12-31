# Documentação central — Moku + Tsunagu

**Fonte única de verdade documental:** este repositório Moku. O repositório Tsunagu mantém somente README/NOTICE próprios e encaminhamentos curtos.

## Direção atual

Nova linhagem limpa baseada nos SHAs oficiais Moku v0.17.0 e Tsunagu v0.10.0. Os forks antigos permanecem preservados e serão usados como arquivo técnico para levantar todas as funcionalidades implementadas e decisões registradas.

## Leitura obrigatória para continuar

1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — estado e próxima ação.
2. [docs/CLEAN_REBUILD_MASTER_PLAN.md](docs/CLEAN_REBUILD_MASTER_PLAN.md) — estratégia e ordem de execução.
3. [docs/CLEAN_REBUILD_FEATURE_CATALOG.md](docs/CLEAN_REBUILD_FEATURE_CATALOG.md) — prioridades resumidas.
4. [docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) — inventário item por item de funcionalidades antigas e ideias futuras.
5. [docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md) — reconhecimento do upstream e aceite das reconstruções.
6. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — contexto técnico permanente.
7. [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](USER_FEEDBACK_AND_REMEDIATION_PLAN.md) — decisões/requisitos confirmados.
8. [PROJECT_READINESS_MATRIX.md](PROJECT_READINESS_MATRIX.md) — prontidão e dependências.
9. [docs/EXECUTION_LOG.md](docs/EXECUTION_LOG.md) — histórico cronológico append-only.

**Não leia docs/archive por padrão.** Consulte documentos antigos quando uma evidência específica exigir. Antes de agir, confirme heads, SHAs, código, testes e CI no GitHub.

## Documentos ativos

| Documento | Responsabilidade |
|---|---|
| CURRENT_HANDOFF.md | Estado e próxima ação concreta. |
| docs/CLEAN_REBUILD_MASTER_PLAN.md | Plano principal, prioridades e fases. |
| docs/CLEAN_REBUILD_FEATURE_CATALOG.md | Ordem e classificação resumida. |
| docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md | Catálogo detalhado, caminhos de código e estado de integração. |
| docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md | Reconhecimento da base oficial e aceite de cada frente. |
| PROJECT_CONTEXT.md | Contexto técnico permanente. |
| USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Decisões e requisitos confirmados. |
| PROJECT_READINESS_MATRIX.md | Estado, dependências e gates. |
| docs/EXECUTION_LOG.md | Evidências, decisões, comandos, testes, SHAs e artefatos. |
| docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Continuidade entre conversas. |

## Referências históricas e técnicas

- docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md — avaliação manual do upstream 0.17.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md — histórico do trabalho na linhagem antiga.
- docs/UPSTREAM_017_STAGED_PORT_PLAN.md — estratégia antiga de port seletivo.
- docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md — proveniência, extensões e idiomas.
- docs/adr/0001-repository-scoped-extension-identity.md e sua variante histórica em docs/archive — decisões de identidade a reconciliar antes de migrations.
- docs/audits/ — três auditorias técnicas completas.
- USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md e docs/archive/ — evidências históricas; não são leitura obrigatória.

## Regra documental

Registrar o que está presente no código, o que está integrado na interface, o que já existe no upstream e o que é apenas futuro. Não declarar recurso completo apenas pela existência de um arquivo.
