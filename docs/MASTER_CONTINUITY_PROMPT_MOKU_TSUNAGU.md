# Continuidade — nova linhagem limpa Moku + Tsunagu

Continue o trabalho seguindo os documentos versionados. Não dependa da memória desta conversa.

## Antes de qualquer ação

Leia, nesta ordem:
1. DOCUMENTATION_INDEX.md
2. CURRENT_HANDOFF.md
3. docs/PROJECT_EXECUTION_PLAN.md
4. PROJECT_READINESS_MATRIX.md
5. docs/CLEAN_REBUILD_MASTER_PLAN.md
6. docs/CLEAN_REBUILD_FEATURE_CATALOG.md
7. docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md
8. docs/LOST_FEATURES_RECOVERY.md
9. docs/FUTURE_FEATURES_BACKLOG.md
10. docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md
11. PROJECT_CONTEXT.md
12. USER_FEEDBACK_AND_REMEDIATION_PLAN.md
13. docs/EXECUTION_LOG.md

Confira no GitHub a branch, o HEAD e os arquivos relevantes. Confira também o código real antes de afirmar que uma etapa está concluída.

## Como continuar

- Retome exatamente a primeira tarefa não concluída em docs/PROJECT_EXECUTION_PLAN.md.
- Trabalhe em uma etapa funcional por vez.
- Não peça ao usuário para listar funcionalidades que devem ser descobertas nos documentos, código, histórico e commits.
- Não comece outra etapa enquanto a atual tiver testes reprovados, defeitos abertos ou aceite Windows pendente.
- Em caso de falha, reproduza, corrija e repita testes; mantenha a etapa atual ativa.
- Atualize o plano, a matriz, o handoff e o log após mudanças relevantes.
- Marque CONCLUÍDA / ACEITA somente com evidências, SHA, testes, CI, Setup e validação aplicável registrados.
- Não considere um componente isolado como prova de funcionalidade integrada.
- Não invente recursos perdidos: compare o fork antigo com os SHAs oficiais e classifique cada item com evidência.
- Ideias futuras não autorizam implementação automática.

## Bases e limites

- Moku oficial v0.17.0: 6f758488e7a35f3d4c73833fbff3936e0e3f180b.
- Tsunagu oficial v0.10.0: d96c6b3d7870b5c2ce3eb73903a866d5794f537c.
- Forks antigos mYagoSec/Moku e mYagoSec/Tsunagu permanecem intactos e são somente fonte de referência.
- Não alterar main/upstream, instalações normais, AppData, bancos ou backups reais.
- Não criar novos repositórios ou mudar branches sem autorização explícita.
- Para teste e distribuição, somente Setup Windows x64 .exe.
- Conversar em português do Brasil, priorizar qualidade e registrar fatos, hipóteses e decisões separadamente.

**Regra principal:** implementar uma etapa, testar, corrigir até passar, validar e só então avançar para a próxima.
