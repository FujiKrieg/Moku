# Matriz de prontidão — nova linhagem Moku + Tsunagu

**Snapshot:** 01/01/2027  
**Fonte de estado detalhado:** [docs/PROJECT_EXECUTION_PLAN.md](docs/PROJECT_EXECUTION_PLAN.md). Esta matriz é apenas um resumo e não pode alterar a ordem do plano.

## Estado geral

- Nova linhagem: planejamento; implementação funcional ainda não iniciada.
- Moku oficial de origem: v0.17.0 — 6f758488e7a35f3d4c73833fbff3936e0e3f180b.
- Tsunagu oficial de origem: v0.10.0 — d96c6b3d7870b5c2ce3eb73903a866d5794f537c.
- Forks antigos: preservados como referência técnica.
- Novos repositórios: ainda não criados.
- Auditoria: documentação extensa já existe; reconciliação item a item e classificação final de perdas ainda abertas.
- Base oficial limpa: reconhecimento funcional isolado ainda pendente.
- Nenhum recurso foi declarado perdido sem comparação verificável com a base oficial.

## Fases e estado

| Ordem | Fase | Estado | Próximo gate |
|---|---|---|---|
| 0 | Fechar auditoria, reconciliar inventário e reconhecer a base oficial | EM ANÁLISE | Cruzar as três auditorias com código/histórico e executar reconhecimento isolado dos SHAs fixos. |
| 1 | Idiomas, Sources e pequenos aprimoramentos de Extensions | NÃO INICIADA | Fechar contrato PT-BR/EN/ALL e identidade de Source/variante. |
| 2 | Backup e importação integral Suwayomi, .mokubackup, .mokuext e snapshots | NÃO INICIADA | Especificação de formato, fixtures e testes de integridade. |
| 3 | Funcionalidades próprias do fork | NÃO INICIADA | Seguir as subetapas 3.1–3.8 do plano de execução. |
| 4 | Futuro opcional | NÃO INICIADA | Revisar backlog e aprovar itens individualmente. |

## Regra de aceite

Cada etapa passa por especificação → implementação → testes → CI no SHA exato → Setup Windows x64 .exe → validação funcional no perfil isolado → correções, se necessárias → aceite.

Uma fase só muda para CONCLUÍDA / ACEITA quando todas as evidências e testes obrigatórios estiverem registrados. CI ou compilação, sozinhas, não concluem uma fase.

Atualize esta matriz e o CURRENT_HANDOFF sempre que o estado mudar. O detalhamento, IDs, evidências, histórico e próxima ação ficam em docs/PROJECT_EXECUTION_PLAN.md e docs/EXECUTION_LOG.md.
