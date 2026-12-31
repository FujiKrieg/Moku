# Matriz de prontidão — Moku + Tsunagu

**Snapshot:** 31/12/2026. CI, build e aceite funcional são estados diferentes.

| Frente | Estado | Próximo gate |
|---|---|---|
| Organização documental | Concluída nesta etapa | Validar commits e manter a fonte única no Moku. |
| Moku Test 0.17.2 | Build e checksum verificados; aceite funcional não presumido | Registrar resultado do teste manual quando ocorrer. |
| Leitor upstream 0.17 | Próxima etapa aprovada; substituição não concluída | Port completo, testes/CI e Setup 0.17.3; depois teste manual. |
| Biblioteca | Planejada após o leitor | Trazer carregamento/renderização preservando Migration, pastas, In Library e edição de capas. |
| Página da obra | Planejada | Progresso por obra/capítulo e agrupamento de versões alternativas; preservar idioma e contagem. |
| Extensions / Sources | Planejada | Carga rápida com obras salvas, configuração individual e filtros de idioma. |
| Idiomas/proveniência | Requisito ativo; integração completa não declarada concluída | Validar PT-BR, EN e ALL em todo o fluxo. |
| Recuperação de perdas | Inventário investigativo inicial | Comparar versões aprovadas, histórico Git, documentos e código. |
| Backlog futuro | Catalogado, não priorizado | Considerar depois das substituições e recuperação. |
| Identidade multi-repositório | ADR/fundação parcial documentados; coexistência completa não presumida | Retomar gates do ADR na etapa de Sources. |

## Evidências do Setup 0.17.2
- Moku source SHA: ec582d6fda1347aca4c7f9a31cb616e6e88227d7.
- Tsunagu source SHA: 296015172b9d55404c51c20244ed03c43e743aa2.
- Workflow: 52924743080 — success.
- Artefato: Moku-Test_0.17.2_x64-setup.exe.
- SHA-256: b0e4f4dc3847c39abdb3bab6753992f5d7a9ea5edb76b788fd6ac816a7f995c3.
- Próximo PATCH: 0.17.3.

O artefato foi gerado e verificado; isso não comprova aceite funcional em runtime.

## Gate por etapa
1. Confirmar branches/SHAs.
2. Registrar escopo e classificação.
3. Implementar somente a etapa ativa.
4. Executar testes/CI nos SHAs exatos.
5. Gerar Setup x64 e conferir versão/manifesto/checksum.
6. Entregar para teste manual.
7. Corrigir apenas problemas relatados e reproduzidos.
8. Avançar após validação e atualização documental.
