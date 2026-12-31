# Moku + Tsunagu — handoff atual

**Atualizado:** 31/12/2026  
**Estratégia:** reconstrução limpa a partir dos snapshots oficiais Moku 0.17.0 e Tsunagu 0.10.0.  
**Estado:** planejamento documental preparado; novos repositórios ainda não criados; nenhuma implementação da nova linhagem iniciada.

## Decisão atual

O usuário informou que o Setup Moku Test 0.17.3 continua apresentando rollback/reapresentação de páginas. Apesar da CI aprovada (frontend 640/640, Rust 13/13 e Tsunagu CI aprovada), o leitor não foi aceito funcionalmente.

A estratégia anterior de continuar adaptando o leitor no fork antigo deixa de ser a linha principal. Vamos iniciar uma linhagem limpa, validar o upstream sem adaptações e reconstruir os recursos próprios por fases. O rollback será testado antes de importar qualquer patch antigo.

## Base proposta, fixada por SHA

| Projeto | Tag oficial | SHA |
|---|---|---|
| Moku | v0.17.0 | 6f758488e7a35f3d4c73833fbff3936e0e3f180b |
| Tsunagu | v0.10.0 | d96c6b3d7870b5c2ce3eb73903a866d5794f537c |

Esses SHAs foram verificados no GitHub. Não usar main/HEAD móvel como ponto de partida. Não criar novos repositórios até revisar o catálogo, definir nomes/branches e concluir a preparação da Fase 0.

## Situação da linhagem antiga

- Moku candidato 0.17.3: 2b4887617fafa06d715d9c2603bb64db6d939f99.
- Tsunagu empacotado: 296015172b9d55404c51c20244ed03c43e743aa2.
- Setup: Moku-Test_0.17.3_x64-setup.exe.
- SHA-256: 55e32271932c4ed8ac01837ac4d2e0ead2a7de8f683a6732fcf308565d6ae70e.
- CI/artefato aprovados; aceite funcional recusado pelo rollback relatado pelo usuário.
- Não continuar a linha antiga do leitor como prioridade. Não copiar suas adaptações automaticamente.

Os repositórios antigos continuam preservados como referência:
- https://github.com/mYagoSec/Moku
- https://github.com/mYagoSec/Tsunagu

## Próxima ordem

1. Revisar completude de docs/CLEAN_REBUILD_FEATURE_CATALOG.md e CLEAN_BASE_ACCEPTANCE_MATRIX.md.
2. Fechar a Fase 0: nomes, branches, identificação do app, perfil de dados e política de versão dos novos projetos.
3. Criar os novos repositórios a partir dos SHAs oficiais fixos, sem alterar os repositórios antigos.
4. Compilar e testar a base limpa sem mudanças funcionais.
5. Aceitar a base no Windows antes de reconstruir qualquer recurso próprio.

Detalhes e gates: docs/CLEAN_REBUILD_MASTER_PLAN.md.

## Guardrails

- Não apagar, renomear ou modificar os forks antigos; eles são a referência histórica e técnica.
- Não tocar em main/upstream, PRs antigos, dados locais, AppData normal, bancos reais ou backups originais sem autorização.
- Não copiar commits inteiros ou funcionalidades antigas sem revisão, teste e motivo.
- Não avançar fase sem aceite da anterior.
- Entregáveis de teste: somente Setup Windows x64 .exe; CI, build e teste manual são gates distintos.
- Preservar Global Search, edição de capas, Migration, In Library, gerenciamento de pastas e Popular Right Now do fork.
- Interface em português do Brasil; evitar atualizações pequenas e repetitivas.
