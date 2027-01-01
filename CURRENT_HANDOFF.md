# Moku + Tsunagu — handoff atual

**Atualizado:** 01/01/2027  
**Estratégia:** nova linhagem limpa baseada nos snapshots oficiais Moku v0.17.0 e Tsunagu v0.10.0.  
**Estado:** planejamento e organização documental; nenhum código funcional da nova linhagem foi alterado.

## Bases fixas

| Projeto | Tag oficial | SHA |
|---|---|---|
| Moku | v0.17.0 | `6f758488e7a35f3d4c73833fbff3936e0e3f180b` |
| Tsunagu | v0.10.0 | `d96c6b3d7870b5c2ce3eb73903a866d5794f537c` |

## Ordem confirmada

0. Fechar a reconciliação da auditoria e reconhecer a base oficial limpa.
1. Idiomas, Sources e pequenos aprimoramentos das Extensions: PT-BR, EN, ALL e identidade correta das variantes.
2. Backup e importação integral da biblioteca Suwayomi .tachibk, sem descartar obras cuja extensão/repositório esteja ausente.
3. Reconstrução seletiva das funcionalidades próprias detalhadas no inventário, uma etapa por vez.
4. Ideias futuras opcionais.

## Resultado da verificação documental de 01/01/2027

- Existem três auditorias técnicas extensas, um inventário detalhado e uma matriz de aceite.
- O inventário cobre grande parte dos recursos antigos, mas a reconciliação item a item com as três auditorias e o histórico ainda está aberta.
- A comparação da implementação antiga com a base oficial limpa ainda não foi aceita; portanto, não há lista de perdas confirmadas.
- O backlog futuro existia apenas como referência curta e foi expandido para separar ideias registradas de candidatos ainda não aprovados.
- A antiga matriz de prontidão e o prompt de continuidade continham uma ordem anterior conflitante; agora a ordem operacional está em docs/PROJECT_EXECUTION_PLAN.md.
- O plano de execução agora define estados, testes, correções, Setup e aceite obrigatório antes de avançar.

## Documentos canônicos

- [Plano de execução](docs/PROJECT_EXECUTION_PLAN.md)
- [Plano mestre](docs/CLEAN_REBUILD_MASTER_PLAN.md)
- [Catálogo priorizado](docs/CLEAN_REBUILD_FEATURE_CATALOG.md)
- [Inventário detalhado](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md)
- [Recursos antigos e possíveis perdas](docs/LOST_FEATURES_RECOVERY.md)
- [Backlog futuro](docs/FUTURE_FEATURES_BACKLOG.md)
- [Matriz de prontidão](PROJECT_READINESS_MATRIX.md)
- [Matriz de aceite](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md)
- [Índice documental](DOCUMENTATION_INDEX.md)

## Estado dos repositórios

Os forks antigos permanecem preservados:
- https://github.com/mYagoSec/Moku
- https://github.com/mYagoSec/Tsunagu

Nenhum novo repositório foi criado. Não modificar main/upstream, forks antigos, instalações existentes, AppData normal, bancos reais ou backups originais.

## Próxima ação

Concluir a Fase 0 do plano de execução: cruzar integralmente as auditorias, os recursos de código e o histórico de commits com o inventário; finalizar a matriz de recursos antigos/perdas; depois reconhecer em ambiente isolado as versões oficiais fixadas. Não iniciar a Fase 1 antes desse gate.
