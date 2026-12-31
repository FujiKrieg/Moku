# Continuidade — nova linhagem limpa Moku + Tsunagu

Continue o planejamento e desenvolvimento dos forks próprios Moku + Tsunagu. A estratégia atual é começar a nova linhagem nos SHAs oficiais fixos:
- Moku 0.17.0: 6f758488e7a35f3d4c73833fbff3936e0e3f180b.
- Tsunagu 0.10.0: d96c6b3d7870b5c2ce3eb73903a866d5794f537c.

Antes de agir, leia DOCUMENTATION_INDEX.md, CURRENT_HANDOFF.md, docs/CLEAN_REBUILD_MASTER_PLAN.md, docs/CLEAN_REBUILD_FEATURE_CATALOG.md, docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md, PROJECT_CONTEXT.md e USER_FEEDBACK_AND_REMEDIATION_PLAN.md.

Os repositórios antigos mYagoSec/Moku e mYagoSec/Tsunagu devem permanecer intactos e servir como referência; não copiar commits/pastas cegamente. Os novos repositórios ainda não foram criados. Não os crie nem altere código até concluir a preparação da Fase 0 e conferir a autorização/escopo registrado.

Primeiro valide a base oficial sem adaptações, especialmente o rollback. Se o bug existir no upstream, corrigir com patch mínimo e teste. Se só aparecer após adaptações antigas, identificar a mudança causadora; não importar o port 0.17.3 automaticamente.

Depois seguir fases e prioridades do plano. Verificar sempre o que já existe no upstream antes de reconstruir. Preservar Global Search, edição de capas, Migration, In Library, pastas e Popular Right Now do fork. Implementar idioma global PT-BR/EN e filtro ALL que mostre todas as linguagens disponíveis, sem inventar suporte de extensão.

Registrar decisões, arquivos, comandos, falhas, testes, SHAs, builds e artefatos no log e nos documentos especializados. CI, Setup e aceite manual são gates separados. Entregáveis de teste: somente Setup Windows x64 .exe. Não alterar main/upstream, forks antigos, instalações/dados reais ou backups sem autorização. Conversar em português do Brasil e priorizar qualidade, não pressa.
