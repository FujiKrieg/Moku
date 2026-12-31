# Documentação central — Moku + Tsunagu

**Fonte única de verdade documental:** este repositório mYagoSec/Moku. O repositório Tsunagu mantém somente README/NOTICE próprios e arquivos curtos de encaminhamento.

## Estratégia atual

A direção mais recente é criar uma nova linhagem limpa a partir dos SHAs oficiais Moku 0.17.0 e Tsunagu 0.10.0. O Setup 0.17.3 antigo continua sem aceite devido ao rollback relatado pelo usuário. Os projetos antigos permanecem preservados como referência; novos repositórios ainda não foram criados.

## Leitura obrigatória para continuar

1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — estratégia atual, estado e próxima ação.
2. [docs/CLEAN_REBUILD_MASTER_PLAN.md](docs/CLEAN_REBUILD_MASTER_PLAN.md) — fases, gates e limites da reconstrução.
3. [docs/CLEAN_REBUILD_FEATURE_CATALOG.md](docs/CLEAN_REBUILD_FEATURE_CATALOG.md) — catálogo priorizado de correções, recursos próprios, perdas candidatas e futuro.
4. [docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md) — testes para aceitar a base oficial sem adaptações.
5. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — arquitetura e regras permanentes.
6. [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](USER_FEEDBACK_AND_REMEDIATION_PLAN.md) — decisões/requisitos confirmados.
7. [PROJECT_READINESS_MATRIX.md](PROJECT_READINESS_MATRIX.md) — prontidão e gates.
8. [docs/EXECUTION_LOG.md](docs/EXECUTION_LOG.md) — histórico cronológico append-only.

**Não leia docs/archive por padrão.** Consulte histórico quando uma evidência específica exigir. Antes de agir, confirme heads, SHAs, código, testes e CI no GitHub.

## Documentos ativos

| Documento | Responsabilidade |
|---|---|
| CURRENT_HANDOFF.md | Estado atual e próxima ação concreta. |
| docs/CLEAN_REBUILD_MASTER_PLAN.md | Plano principal e fases da nova linhagem. |
| docs/CLEAN_REBUILD_FEATURE_CATALOG.md | Inventário completo por prioridade e categoria. |
| docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md | Aceite da base oficial limpa. |
| PROJECT_CONTEXT.md | Contexto técnico permanente. |
| USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Decisões e requisitos confirmados do usuário. |
| PROJECT_READINESS_MATRIX.md | Estado, dependências e gates. |
| docs/EXECUTION_LOG.md | Investigação, decisões, comandos, testes, falhas, SHAs e artefatos. |
| docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Prompt curto para uma nova conversa. |

## Referências históricas e técnicas

- docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md — avaliação manual do upstream 0.17.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md — histórico do port seletivo e do candidato 0.17.3; não é plano ativo.
- docs/UPSTREAM_017_STAGED_PORT_PLAN.md — estratégia antiga de port seletivo, agora supersedida pela reconstrução limpa.
- docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md — proveniência, extensões e idiomas.
- docs/adr/0001-repository-scoped-extension-identity.md e docs/archive/2026-12-31/ADR_0001_TSUNAGU_VARIANT_PRE_CLEANUP.md — ADRs antigos que precisam ser reconciliados antes de qualquer migration.
- docs/audits/ — as três auditorias completas; consultar por área.
- USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md e docs/archive/ — evidências históricas; não são leitura obrigatória.

## Regra

A documentação compartilhada permanece somente no Moku. Não duplicar os documentos extensos no Tsunagu. Distinguir fatos, relatos, hipóteses, candidatos, decisões e aceite. Não declarar recurso perdido, corrigido ou concluído sem evidência.
