# Moku + Tsunagu — handoff atual

**Atualizado:** 01/01/2027  
**Estado:** auditoria histórica e planejamento; nenhuma implementação funcional da nova linhagem foi iniciada.

## Correção de entendimento

"Funcionalidades perdidas" significa recursos que foram implementados em versões posteriores do nosso próprio fork e desapareceram quando voltamos ao baseline aprovado. Não significa recursos ausentes na base oficial.

"Funcionalidades futuras" significa recursos que nunca foram implementados em nenhuma versão histórica do nosso fork. Um recurso implementado depois do baseline e ausente após o rollback pertence à recuperação, não ao backlog futuro.

## Marcos Git conhecidos

| Marco | Moku | Tsunagu |
|---|---|---|
| Baseline aprovado registrado como Test #28 | `cf6d60f6fa3a2587f6b617ecace6433f65138837` | `2b49df858754d14a38e9929ca5cd04e9eaa09d40` |
| Snapshot posterior disponível | `986db9536f0320a7607a74112d44a56511a82cec` | `296015172b9d55404c51c20244ed03c43e743aa2` |

Compare preliminar: 910 commits posteriores no Moku e 820 no Tsunagu; 193 e 167 caminhos de arquivo alterados. Os totais incluem código, testes, documentação, CI, correções e refatorações. A auditoria funcional de todos os commits ainda está aberta. O Setup exato do #28 não foi identificado com segurança nos documentos históricos.

## Ordem

0. Concluir a auditoria do rollback no próprio fork e identificar o que nunca foi implementado.
1. Idiomas, Sources e extensões: PT-BR, EN, ALL, identidade de variantes e aprimoramentos pequenos.
2. Backup e importação integral Suwayomi, além dos formatos próprios.
3. Recuperar funcionalidades aprovadas que se perderam no rollback, por dependência.
4. Implementar recursos futuros somente se nunca tiverem existido e forem aprovados.

A comparação com a base oficial é separada e não define perdas do rollback. A escolha entre usar o baseline próprio #28 como base de código inicial ou manter os SHAs oficiais registrados nos documentos anteriores precisa ser confirmada antes de criar repositórios ou iniciar implementação.

## Documentos principais

- [Plano de execução](docs/PROJECT_EXECUTION_PLAN.md)
- [Auditoria histórica do rollback](docs/FORK_ROLLBACK_FEATURE_AUDIT.md)
- [Funcionalidades perdidas](docs/LOST_FEATURES_RECOVERY.md)
- [Backlog futuro](docs/FUTURE_FEATURES_BACKLOG.md)
- [Inventário detalhado](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md)
- [Catálogo priorizado](docs/CLEAN_REBUILD_FEATURE_CATALOG.md)
- [Matriz de prontidão](PROJECT_READINESS_MATRIX.md)
- [Matriz de aceite](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md)

## Limites

Os forks antigos permanecem preservados como referência. Não alterar main/upstream, instalações normais, AppData, bancos reais ou backups originais. Nenhum novo repositório foi criado.

## Próxima ação

Completar Fase 0: percorrer o intervalo Git entre baseline #28 e snapshot posterior; comparar código e testes; identificar, uma por uma, as funcionalidades preservadas, perdidas no rollback, parciais e nunca implementadas. Depois confirmar a base de código inicial da nova linhagem. Não iniciar implementação antes desse gate.
