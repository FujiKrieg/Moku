# Documentação central — Moku + Tsunagu

**Fonte única de verdade documental:** este repositório, mYagoSec/Moku. A documentação compartilhada dos dois projetos não é duplicada em Tsunagu.

## Leitura obrigatória
1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — branches, SHAs, build atual e próxima etapa.
2. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — arquitetura e regras permanentes.
3. [docs/UPSTREAM_017_STAGED_PORT_PLAN.md](docs/UPSTREAM_017_STAGED_PORT_PLAN.md) — ordem aprovada das substituições.
4. [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](USER_FEEDBACK_AND_REMEDIATION_PLAN.md) — decisões confirmadas.
5. [PROJECT_READINESS_MATRIX.md](PROJECT_READINESS_MATRIX.md) — estado por etapa.
6. [docs/EXECUTION_LOG.md](docs/EXECUTION_LOG.md) — histórico append-only; consulte as entradas pertinentes.

**Não leia docs/archive por padrão.** Consulte o histórico só quando uma decisão/evidência específica exigir. Confirme branches, commits, código, testes e CI no GitHub antes de agir.

## Documentos ativos
| Documento | Responsabilidade |
|---|---|
| CURRENT_HANDOFF.md | Snapshot curto da continuidade. |
| PROJECT_CONTEXT.md | Contexto técnico permanente, sem histórico cumulativo. |
| PROJECT_READINESS_MATRIX.md | Estado de implementação, testes e aceite. |
| USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Requisitos e decisões confirmadas. |
| docs/UPSTREAM_017_STAGED_PORT_PLAN.md | Plano principal das substituições. |
| docs/LOST_FEATURES_RECOVERY.md | Inventário investigativo de recursos possivelmente regredidos. |
| docs/FUTURE_FEATURES_BACKLOG.md | Funcionalidades futuras aprovadas e propostas não priorizadas. |
| docs/EXECUTION_LOG.md | Registro cronológico de ações, comandos, testes, falhas e SHAs. |
| docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Prompt curto para nova conversa. |

## Referências técnicas — ler quando a etapa exigir
- docs/adr/0001-repository-scoped-extension-identity.md — decisão arquitetural multi-repositório.
- docs/BUILD_VERSIONING_POLICY.md — versões e Setup.
- docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md — fontes/identidade/idiomas.
- docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md — evidência de aprovação do upstream 0.17.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md — experimento anterior; não prevalece sobre o plano staged.
- docs/MOKU_TEST_DIAGNOSTICS_2026-12-30.md — diagnóstico da build.
- docs/READER_NAVIGATION_REGRESSION_2026-12-30.md — histórico do leitor antigo; não atribuir automaticamente ao oficial.
- docs/TRANSLATING.md, CONTRIBUTING.md e docs/audits/ — guias/auditorias, ler quando necessário.

## Histórico e regra de continuidade
As versões extensas anteriores foram preservadas em docs/archive/2026-12-31/. Arquivos históricos anteriores continuam preservados, mas não são leitura obrigatória. Um export de conversa está arquivado; a cópia idêntica exceto pelo horário de exportação foi removida.

A documentação compartilhada vive somente em mYagoSec/Moku. Em Tsunagu ficam README.md, NOTICE.md e arquivos curtos de encaminhamento. Não duplicar documentos comuns. Distinguir fatos confirmados, candidatos a auditoria, hipóteses e itens a confirmar.
