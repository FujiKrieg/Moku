# Matriz de prontidão — Moku + Tsunagu

**Snapshot:** 01/01/2027  
**Fonte de estado detalhado:** [docs/PROJECT_EXECUTION_PLAN.md](docs/PROJECT_EXECUTION_PLAN.md). Esta matriz é resumo e não altera a ordem do plano.

## Estado geral

- Auditoria de rollback do próprio fork: EM ANÁLISE.
- Baseline técnico registrado: Moku Test #28 — Moku `cf6d60f6fa3a2587f6b617ecace6433f65138837`; Tsunagu `2b49df858754d14a38e9929ca5cd04e9eaa09d40`.
- Snapshot posterior disponível: Moku `986db9536f0320a7607a74112d44a56511a82cec`; Tsunagu `296015172b9d55404c51c20244ed03c43e743aa2`.
- Compare preliminar: 910 commits posteriores no Moku, 820 no Tsunagu; 193 e 167 caminhos de arquivo alterados. Não representa contagem de funcionalidades.
- O histórico completo desses intervalos ainda não foi paginado/revisado.
- A classificação de funcionalidades preservadas, perdidas, parciais e futuras permanece aberta.
- A base de código da nova linhagem ainda precisa ser confirmada diante da distinção entre baseline aprovado do fork e SHAs oficiais registrados nos planos anteriores.
- Nenhum repositório novo ou código funcional foi criado/alterado.

## Fases

| Ordem | Fase | Estado | Próximo gate |
|---|---|---|---|
| 0 | Auditar o rollback do próprio fork, separar futuro e confirmar a base de partida | EM ANÁLISE | Confirmar baseline/snapshot, percorrer todos os commits, comprovar funcionalidades item a item e resolver a base inicial. |
| 1 | Idiomas, Sources e Extensions | NÃO INICIADA | Contrato PT-BR/EN/ALL e identidade, com Manga Ball e Xcomic como testes. |
| 2 | Backup e importação Suwayomi + formatos próprios | NÃO INICIADA | Especificação, fixtures, round-trip e integridade. |
| 3 | Recuperação das funcionalidades próprias | NÃO INICIADA | Usar inventário cronológico e dependências aprovadas. |
| 4 | Futuro nunca implementado | NÃO INICIADA | Confirmar por histórico e aprovar item a item. |

## Regra de aceite

Para cada funcionalidade: especificar → implementar → testar → CI no SHA exato → Setup Windows x64 .exe → validar em perfil isolado → corrigir erros → aceitar. Não avançar com falhas ou teste manual pendente.

A fase só muda para CONCLUÍDA / ACEITA com evidências registradas. CI/build sozinhas não equivalem a aceite.
