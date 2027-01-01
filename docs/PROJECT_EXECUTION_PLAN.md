# Plano de execução contínua — Moku + Tsunagu

**Snapshot:** 01/01/2027  
**Estado geral:** auditoria histórica pendente; nenhuma implementação funcional da nova linhagem iniciada.  
**Fonte de verdade da ordem e do estado:** este documento. A matriz de prontidão é apenas resumo.

## Estados permitidos

| Estado | Significado |
|---|---|
| NÃO INICIADA | Nenhum trabalho executado. |
| EM ANÁLISE | Requisitos, código, histórico ou dependências em investigação. |
| EM IMPLEMENTAÇÃO | Alterações funcionais em andamento. |
| EM TESTE | Testes automatizados/integração em execução. |
| CORREÇÃO NECESSÁRIA | Falha reproduzida; permanecer na etapa, corrigir e repetir testes. |
| AGUARDANDO TESTE WINDOWS | CI/build passaram; falta validar Setup e comportamento real no Windows. |
| BLOQUEADA | Depende de decisão, acesso ou ação externa. |
| CONCLUÍDA / ACEITA | Critérios cumpridos, evidências e SHA registrados. |

## Regras que não podem ser puladas

1. Uma etapa funcional por vez.
2. Antes de implementar, conferir requisitos, inventário, evidências e dependências.
3. Implementar apenas o escopo da etapa ativa.
4. Testar a etapa antes de começar outra.
5. Se houver erro, manter a etapa ativa, reproduzir, corrigir e repetir testes/regressões.
6. Não avançar com falhas, testes reprovados ou aceite pendente.
7. CI verde não substitui teste funcional.
8. Quando houver alteração executável, entregar somente Setup Windows x64 `.exe`, em perfil isolado.
9. Atualizar este plano, a matriz, o handoff e o log em cada mudança relevante.
10. Retomar sempre pela documentação e pelo código/HEAD reais, nunca pela memória do chat.

## Situação inicial

- Baseline de código próprio registrado: Moku Test #28 — Moku `cf6d60f6fa3a2587f6b617ecace6433f65138837`; Tsunagu `2b49df858754d14a38e9929ca5cd04e9eaa09d40`.
- Snapshot posterior disponível para comparação: Moku `986db9536f0320a7607a74112d44a56511a82cec`; Tsunagu `296015172b9d55404c51c20244ed03c43e743aa2`.
- O compare estrutural revelou 910 commits posteriores no Moku e 820 no Tsunagu. A leitura funcional completa ainda não ocorreu.
- Três auditorias técnicas e um inventário amplo já existem, mas ainda precisam ser reconciliados com a linha do tempo.
- A classificação de perdas e futuro foi corrigida: perdas são recursos de versões posteriores do nosso próprio fork ausentes após rollback; futuro são recursos nunca implementados em nenhuma versão.
- Os documentos anteriores registram a base oficial Moku 0.17.0/Tsunagu 0.10.0 para a nova linhagem. A explicação mais recente também fala em partir do baseline aprovado do fork. Essa escolha precisa ser confirmada antes de criar repositórios ou iniciar código.

## Definições funcionais

- **Preservada:** existia no baseline aprovado do próprio fork.
- **Perdida no rollback:** foi implementada em versão posterior do próprio fork e desapareceu ao voltar ao baseline.
- **Parcial/não aceita:** foi iniciada, mas não chegou a fluxo funcional e aceito.
- **Futura:** nunca foi implementada em qualquer versão histórica do fork.
- **Nativa da base de partida:** já existe no código escolhido para a nova linhagem; classificação separada.

A comparação com o upstream oficial não define perdas do rollback. Serve apenas para saber o que já existe na base escolhida e evitar trabalho duplicado.

## Ordem obrigatória

### FASE 0 — Auditoria histórica do fork e preparação

**Estado: EM ANÁLISE — BLOQUEIA implementação.**

1. Confirmar os SHAs do baseline restaurado #28 em Moku e Tsunagu.
2. Confirmar qual snapshot posterior deve ser usado como fonte de recursos.
3. Paginar e classificar todos os 910 commits do intervalo Moku e 820 do Tsunagu.
4. Comparar árvores e código no baseline e no snapshot posterior.
5. Seguir cada recurso funcional em UI → estado → API → backend → banco → persistência.
6. Correlacionar cada mudança a testes, CI, Setup e feedback/aceite manual.
7. Preencher item por item o que foi preservado, implementado depois, perdido no rollback, parcial/não aceito e o que é somente mudança interna.
8. Pesquisar todo o histórico antes de classificar um desejo como futuro/nunca implementado.
9. Atualizar o inventário e os documentos de recuperação/futuro.
10. Fazer separadamente o reconhecimento da base de código escolhida para a nova linhagem.
11. Confirmar se a nova linhagem parte dos SHAs oficiais Moku 0.17.0/Tsunagu 0.10.0 ou diretamente do baseline aprovado do próprio fork. Não inferir essa decisão.
12. Aprovar o inventário e a ordem final antes de criar novos repositórios ou implementar.

**Aceite da Fase 0:**
- Baseline real confirmado.
- Snapshot posterior confirmado.
- Todos os commits do intervalo pesquisados, sem páginas omitidas.
- Funcionalidades preservadas, perdidas, parciais e futuras separadas corretamente.
- Cada item com commits, arquivos, testes e aceite disponível.
- Mudanças internas excluídas da contagem de funcionalidades.
- Base da nova linhagem e ordem de recuperação sem ambiguidade.

### FASE 1 — Idiomas, Sources e pequenos aprimoramentos de Extensions

**Estado: NÃO INICIADA.**

- Contrato PT-BR, EN e ALL.
- PT-BR e EN restritos às variantes identificadas; ALL inclui todas as linguagens disponíveis na Source, sem ser limitado pela preferência global.
- Preferência global ordenável, com PT-BR e EN em primeiro lugar.
- Identidade estável de repositório, extensão, Source, variante e obra.
- Preservação de idioma/origem em busca, ficha, biblioteca, capítulos, leitor, progresso e Sync.
- Finalizar apenas os pequenos aprimoramentos confirmados de Extensions: catálogo/variantes, configurações individuais, credenciais mascaradas, acervo por Source, health e gerenciamento de repositórios.
- Testar Manga Ball PT-BR e Xcomic PT-BR de ponta a ponta.

**Aceite:** testes separados PT-BR/EN/ALL; variants isoladas; persistência das configurações; nenhum segredo em logs; fonte/idioma mantidos de pesquisa até leitura e retomada; Setup e validação Windows em perfil isolado.

### FASE 2 — Backup, restauração e importação Suwayomi

**Estado: NÃO INICIADA.**

- Importar todas as obras normais de `.tachibk`, inclusive sem extensão/repositório.
- Preservar metadados, capas disponíveis, categorias/pastas, capítulos, leitura, marcadores, página exata, histórico e tracking quando disponíveis.
- Associar origem/idioma somente em correspondência verificável e única; manter origem não resolvida quando faltarem dados.
- Permitir reassociação posterior com confirmação.
- Prévia, progresso, relatório por obra, falhas isoladas e idempotência.
- Não substituir biblioteca existente sem ação explícita.
- Validar também `.mokubackup`, `.mokuext` e snapshots.

**Aceite:** fixtures válidas/inválidas; origem presente/ausente; contagens reconciliadas; round-trip de página/histórico; reimportação sem duplicação; restauração testada sem dados reais; Setup e validação em perfil isolado.

### FASE 3 — Reconstrução seletiva de funcionalidades próprias

**Estado: NÃO INICIADA.**

Usar o inventário cronológico. Recuperar primeiro as funcionalidades comprovadamente perdidas e aprovadas, depois preservar/adaptar as parciais aceitas. Não portar cegamente pastas ou commits completos.

| Subetapa | Escopo inicial |
|---|---|
| 3.1 | Identidade da obra, ficha, Sources, capítulos alternativos, lacunas, capas e progresso por variante. |
| 3.2 | Biblioteca, pastas, abas, filtros, ordenações, operações em lote, capas/cache e diagnósticos. |
| 3.3 | Global Search, busca por Source, Tags, Quick Add e Popular Right Now. |
| 3.4 | Home, Hero, pins, ambiência, Highlights, Recent Activity, Heatmap, histórico e estatísticas. |
| 3.5 | Migração individual e em lote. |
| 3.6 | Leitor manga e novels: modos, presets, ajustes, zoom, seek, progresso e retomada. |
| 3.7 | Downloads, fontes locais, automações, tracking, Discord, FlareSolverr, Sync e diagnósticos. |
| 3.8 | Desempenho, cache, capas, concorrência, memória e scroll. |

A ordem final dentro da Fase 3 deverá seguir dependências comprovadas no inventário.

### FASE 4 — Futuro

**Estado: NÃO INICIADA.**

Somente recursos que nunca existiram em nenhuma versão histórica do fork, depois de auditados e aprovados individualmente.

## Ciclo obrigatório para cada etapa/subetapa

1. Preparação: ler este plano, inventário, matriz, handoff e log; confirmar branch e SHA.
2. Especificação: registrar requisito, arquivos, APIs, dados, dependências e critérios de aceite.
3. Implementação: alterar somente o escopo ativo.
4. Testes locais: unitários, integração, tipo, lint e build relevantes.
5. CI: conferir workflows no SHA exato.
6. Setup: gerar somente instalador Windows x64 `.exe` quando aplicável, com manifesto e SHA-256.
7. Validação Windows: perfil isolado, cenários reais e sem tocar em dados de produção.
8. Correção: se falhar, registrar CORREÇÃO NECESSÁRIA, corrigir e repetir testes.
9. Aceite: registrar evidências, SHA, limitações e teste manual/usuário quando aplicável.
10. Avanço: somente após CONCLUÍDA / ACEITA.

## Registro por tarefa

Registrar ID, estado, requisito, evidências, arquivos/símbolos, dependências, branch/SHA inicial, arquivos alterados, testes e resultados, workflows/run IDs, Setup/SHA-256, validação Windows, defeitos/correções, aceite e próxima ação.

## Documentos que controlam a continuidade

- Este plano: ordem, estados e gates.
- `PROJECT_READINESS_MATRIX.md`: resumo, subordinado a este plano.
- `CURRENT_HANDOFF.md`: estado e próxima ação.
- `CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md`: detalhes individuais e evidências.
- `LOST_FEATURES_RECOVERY.md` + `FORK_ROLLBACK_FEATURE_AUDIT.md`: perdas do rollback do próprio fork.
- `FUTURE_FEATURES_BACKLOG.md`: somente recursos nunca implementados.
- `CLEAN_BASE_ACCEPTANCE_MATRIX.md`: reconhecimento/aceite da base escolhida.
- `EXECUTION_LOG.md`: histórico cronológico.

Não alterar main/upstream, instalações normais, AppData, bancos reais ou backups originais. Não criar repositórios sem autorização. Nunca declarar funcionalidade pronta só por existir arquivo, commit, build ou CI.
