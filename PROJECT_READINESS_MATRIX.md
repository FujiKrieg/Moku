# Matriz de prontidão — reconstrução limpa Moku + Tsunagu

**Snapshot:** 31/12/2026. Nenhuma implementação da nova linhagem começou.

| Fase/área | Prioridade | Estado | Próximo gate |
|---|---|---|---|
| Decisão de reconstrução limpa | P0 | Aprovada no planejamento | Revisar catálogo e preparar criação dos novos repositórios. |
| Catálogo de funcionalidades | P0 | Inventário amplo criado; revisão de completude ainda aberta | Confrontar os grupos com auditorias/código e decidir eventuais lacunas. |
| SHAs oficiais de origem | P0 | Verificados | Usar exatamente Moku 0.17.0 e Tsunagu 0.10.0. |
| Novos repositórios | P0 | Ainda não criados | Definir nomes, branches, identidade de app e perfil de dados. |
| Base limpa sem adaptações | P0 | Ainda não compilada/testada nesta nova linhagem | Criar Setup isolado e executar CLEAN_BASE_ACCEPTANCE_MATRIX.md. |
| Rollback do leitor | P0 | Não aceito na linhagem antiga; causa não identificada | Reproduzir primeiro no clean base e comparar só depois com o port antigo. |
| Identidade multi-repositório | P0/P1 | Requisito e ADR histórico existem; arquitetura nova ainda não desenhada | Reconciliar ADRs e desenhar contrato antes de migrations. |
| Preferência global PT-BR/EN e filtro ALL | P1 | Requisito explicitado; não implementado na nova linhagem | Especificar capacidades de Source e testar ALL com todos os idiomas disponíveis. |
| Recursos próprios do fork | P1/P2 | Catálogo criado; não portados | Verificar o que o 0.17 já oferece e reconstruir seletivamente. |
| Recursos possivelmente perdidos | P1/P2 | Lista investigativa; nada declarado perdido confirmado | Comparar builds aprovadas, diffs, código e testes. |
| Backup/restore/Sync | P1 | Requisitos históricos documentados | Definir compatibilidade e gates de dados antes de migrations. |
| Tradução/upscale/preload e demais futuro | P3 | Roadmap catalogado | Priorizar só após estabilidade e decisão específica. |

## SHAs de origem propostos

- Moku oficial v0.17.0: 6f758488e7a35f3d4c73833fbff3936e0e3f180b.
- Tsunagu oficial v0.10.0: d96c6b3d7870b5c2ce3eb73903a866d5794f537c.

## Observação sobre o Setup 0.17.3 antigo

O Setup Moku Test 0.17.3 foi compilado e passou por CI e verificação de checksum. O usuário informou que o rollback continua acontecendo. Portanto, a etapa do leitor na linhagem antiga não está aceita. Compilação, CI e hash não substituem o teste funcional.

## Regra de gate

Fase 0 (inventário/preparação) → Fase 1 (base oficial limpa) → Fase 2 (correções 0.17 reproduzidas) → Fase 3 (identidade/idiomas) → reconstrução de recursos próprios → backup/Sync → futuro. Não avançar por calendário ou por pressão para gerar instalador.
