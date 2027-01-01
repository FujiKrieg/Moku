# Continuidade — Moku + Tsunagu

Continue o trabalho pelos documentos versionados. Não dependa da memória de conversas anteriores.

## Antes de qualquer ação

Leia, nesta ordem:
1. DOCUMENTATION_INDEX.md
2. CURRENT_HANDOFF.md
3. docs/PROJECT_EXECUTION_PLAN.md
4. PROJECT_READINESS_MATRIX.md
5. docs/FORK_ROLLBACK_FEATURE_AUDIT.md
6. docs/LOST_FEATURES_RECOVERY.md
7. docs/FUTURE_FEATURES_BACKLOG.md
8. docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md
9. docs/CLEAN_REBUILD_FEATURE_CATALOG.md
10. docs/CLEAN_REBUILD_MASTER_PLAN.md
11. docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md
12. PROJECT_CONTEXT.md
13. USER_FEEDBACK_AND_REMEDIATION_PLAN.md
14. docs/EXECUTION_LOG.md

Confira no GitHub a branch, o HEAD, os SHAs e o código real antes de afirmar que uma etapa está concluída.

## Próxima tarefa obrigatória

Retome a Fase 0 de docs/PROJECT_EXECUTION_PLAN.md. **Não implemente funcionalidades ainda.**

A auditoria precisa:
- confirmar o baseline aprovado do próprio fork (Moku Test #28 e os SHAs associados);
- confirmar o snapshot posterior;
- percorrer todo o histórico Git entre esses marcos, com paginação;
- identificar o que já existia no baseline, o que foi implementado depois, o que desapareceu após rollback, o que ficou parcial/não aceito e o que nunca foi implementado;
- cruzar commits com arquivos, testes, CI, Setup e feedback manual;
- atualizar o inventário, a lista de recuperação e o backlog futuro;
- separar a auditoria do rollback da comparação com o upstream oficial.

**Perda** significa uma funcionalidade implementada em versões posteriores do nosso próprio fork e ausente depois do rollback. **Futuro** significa uma funcionalidade que nunca foi implementada em nenhuma versão histórica do fork. Não use a ausência em upstream para declarar uma perda.

Antes de criar novos repositórios ou alterar código, confirme qual será a base da nova linhagem. Os documentos anteriores registram como proposta os SHAs oficiais Moku v0.17.0/Tsunagu v0.10.0; o baseline próprio #28 é o marco de comparação do rollback e pode ser a base pretendida conforme a explicação mais recente do usuário. Não escolha entre essas opções silenciosamente.

## Quando a auditoria for aprovada

Só depois de o usuário revisar o inventário e confirmar a base:
- seguir a ordem de fases em docs/PROJECT_EXECUTION_PLAN.md;
- trabalhar em uma etapa por vez;
- implementar → testar → corrigir até passar → gerar Setup Windows x64 .exe quando aplicável → validar em perfil isolado → registrar aceite;
- não avançar enquanto houver falhas, correções abertas ou teste funcional pendente.

Atualize o plano, a matriz, o handoff e o log com os estados reais, SHAs, arquivos, testes, defeitos, correções e próxima ação. Use os estados definidos no plano. Não dependa da memória do chat.

## Restrições

- Não peça ao usuário para listar funcionalidades que podem ser encontradas em documentos, commits e código.
- Não alterar main/upstream, instalações normais, AppData, bancos ou backups reais.
- Não criar novos repositórios ou mudar branches sem autorização explícita.
- Para entregas Windows, somente Setup x64 .exe.
- Conversar em português do Brasil, priorizar qualidade e registrar fatos, hipóteses e decisões separadamente.

**Regra principal:** a Fase 0 precisa terminar antes da reconstrução. Depois, cada etapa só avança quando estiver testada, corrigida e aceita.
