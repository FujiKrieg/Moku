# Plano de execução contínua — Moku + Tsunagu

**Snapshot:** 01/01/2027  
**Estado geral:** planejamento em preparação; nenhuma implementação funcional da nova linhagem iniciada.  
**Fonte de estado operacional:** este documento. A matriz de prontidão é apenas o resumo.

## Regras que não podem ser puladas

1. Trabalhar em uma única etapa funcional por vez.
2. Antes de implementar, conferir o requisito, a evidência no inventário, o que já existe no upstream e as dependências.
3. Implementar somente o escopo da etapa ativa.
4. Testar a etapa antes de começar outra.
5. Se qualquer teste ou validação falhar, manter a etapa ativa, registrar o defeito, corrigir e repetir os testes afetados e de regressão.
6. Não avançar enquanto os critérios de aceite da etapa atual não estiverem cumpridos.
7. CI verde e compilação não equivalem a teste funcional. Para comportamento de interface, dados e instalação, gerar Setup Windows x64 e validar em perfil isolado.
8. Não marcar como concluído algo que dependa de teste manual ainda não realizado.
9. Atualizar este plano, a matriz de prontidão, CURRENT_HANDOFF e EXECUTION_LOG sempre que o estado mudar.
10. Não usar a memória da conversa como fonte de estado. A retomada deve ser feita pela leitura destes documentos e pela conferência do código e do SHA real da branch.

## Estados permitidos

| Estado | Significado |
|---|---|
| NÃO INICIADA | Nenhum trabalho executado para a etapa. |
| EM ANÁLISE | Requisitos, código, dependências ou desenho ainda estão sendo conferidos. |
| EM IMPLEMENTAÇÃO | Alterações funcionais estão em andamento. |
| EM TESTE | Implementação concluída provisoriamente; testes automatizados/integração estão em execução. |
| CORREÇÃO NECESSÁRIA | Existe falha reproduzida ou teste reprovado; a etapa não pode avançar. |
| AGUARDANDO TESTE WINDOWS | CI/build passaram, mas falta validar o Setup e o comportamento real no Windows. |
| BLOQUEADA | Depende de decisão, acesso, dependência ou ação externa. |
| CONCLUÍDA / ACEITA | Critérios de aceite cumpridos; evidências e SHA registrados. |

## Situação inicial confirmada

- Moku de referência: v0.17.0, SHA `6f758488e7a35f3d4c73833fbff3936e0e3f180b`.
- Tsunagu de referência: v0.10.0, SHA `d96c6b3d7870b5c2ce3eb73903a866d5794f537c`.
- Forks antigos preservados como fonte de código, comportamento, decisões e evidências.
- Novos repositórios ainda não criados.
- A auditoria possui três relatórios técnicos extensos e um inventário de reconstrução, mas a reconciliação item a item entre essas fontes ainda está aberta.
- A comparação funcional executada e aceita da nova base oficial ainda não foi registrada.
- Nenhuma funcionalidade foi declarada como perda confirmada sem comparação com a base limpa.
- Próximo trabalho: fechar a reconciliação do inventário e reconhecer a base oficial; não começar a implementar funcionalidades antes desses gates.

## Ordem obrigatória de trabalho

### FASE 0 — Fechar auditoria e reconhecer a base oficial

**Estado: EM ANÁLISE**

Objetivo: garantir que a lista de funcionalidades, perdas e futuro esteja correta e descobrir o que Moku 0.17.0/Tsunagu 0.10.0 já entregam nativamente.

Tarefas:
- F0.1 — Cruzar cada item das três auditorias técnicas, histórico de feedbacks, documentação e commits com o inventário detalhado.
- F0.2 — Separar cada item em: implementado no fork antigo; parcial/não integrado; removido ou substituído; existente no upstream oficial; candidato a reconstrução; futuro; não confirmado.
- F0.3 — Comparar os recursos do fork antigo com os SHAs oficiais fixos. Só depois dessa comparação classificar uma funcionalidade como realmente ausente/perdida na nova base.
- F0.4 — Finalizar a lista de funcionalidades futuras, separando ideias registradas de melhorias ainda não aprovadas.
- F0.5 — Fazer reconhecimento isolado da base oficial: build Windows x64, inicialização, Sources, biblioteca, ficha, capítulos, leitor, novels e backup nativo, sem importar adaptações antigas.
- F0.6 — Registrar limitações, dependências, diferenças e testes de referência.
- F0.7 — Preparar a criação dos novos repositórios somente depois de revisar o planejamento e obter autorização explícita; usar exatamente os SHAs fixos.

Critério para encerrar a Fase 0:
- Inventário reconciliado com as auditorias, código e histórico relevante.
- Implementado, parcial, não integrado, perdido e futuro separados.
- Comparação da base oficial registrada com evidência.
- Pendências e incertezas identificadas.
- Estrutura isolada de teste e plano de distribuição confirmados.

### FASE 1 — Idiomas, Sources e Extensions

**Estado: NÃO INICIADA**

Primeira prioridade funcional.

Escopo:
- Contrato de idiomas PT-BR, EN e ALL.
- PT-BR e EN apresentam somente suas variantes identificadas.
- ALL apresenta todas as linguagens realmente oferecidas pela Source, sem ser limitado pela preferência global.
- Preferência global ordenável, começando por PT-BR e EN, sem ocultar variantes.
- Identidade estável entre repositório, extensão, Source e variante.
- Preservação da origem e do idioma da obra em busca, ficha, biblioteca, capítulos, leitor e serviços.
- Pequenos aprimoramentos restantes da tela Extensions: catálogo e filtros de variantes, preferências individuais, credenciais mascaradas, acervo por Source, health checks e ações de repositório/instalação que forem confirmadas no inventário.
- Comportamento claro quando a Source não oferece configuração nativa de idioma.
- Usar Manga Ball e Xcomic como casos concretos de regressão PT-BR; preservar exatamente esses nomes e confirmar a variante real em ficha, Biblioteca, capítulos, cabeçalho do leitor, progresso e retomada.

Critérios de aceite:
- Testes separados para PT-BR, EN e ALL.
- Casos reais obrigatórios: Manga Ball PT-BR e Xcomic PT-BR, sem trocar nome, fonte, variante ou idioma entre pesquisa, ficha, Biblioteca e leitor.
- Duas variantes da mesma extensão não podem misturar obras, capítulos ou progresso.
- Preferência global não pode esconder outros idiomas de ALL.
- Configuração individual precisa ser persistida e reaplicada.
- Nenhum segredo pode aparecer em logs ou diagnósticos.
- Fluxos de pesquisa → ficha → biblioteca → leitor preservam a mesma Source/variante.
- Setup Windows x64 validado em perfil isolado quando houver mudanças de interface/runtime.

### FASE 2 — Backup, restauração e importação Suwayomi

**Estado: NÃO INICIADA**

Segunda prioridade funcional, imediatamente após a Fase 1.

Escopo:
- Importar todas as obras normais presentes no .tachibk, inclusive quando extensão/repositório estiver ausente.
- Preservar obra, URL, metadados, capas disponíveis, categorias/pastas, capítulos, estado lido, marcadores e tracking compatível.
- Ler e gravar página exata e histórico quando existirem no arquivo.
- Associar origem/idioma somente quando houver correspondência verificável e única.
- Manter a obra preservada e com origem não resolvida quando não houver dados suficientes.
- Permitir associação posterior, explicitamente confirmada.
- Prévia, progresso, relatório por obra, erros isolados e importação idempotente.
- Nunca substituir a biblioteca existente sem ação explícita.
- Validar também .mokubackup, .mokuext e snapshots, mantendo compatibilidade e identidade de repositórios.

Critérios de aceite:
- Fixtures válidas, inválidas, com Source disponível e indisponível.
- Contagem de entrada e saída reconciliada.
- Página, marcadores e histórico comparados campo a campo.
- Reimportação sem duplicação.
- Testes de falha parcial, restauração e preservação de dados.
- Nenhum dado real ou backup original usado nos testes.
- Setup Windows x64 e validação de fluxo de importação em perfil sintético isolado.

### FASE 3 — Reconstrução das funcionalidades próprias

**Estado: NÃO INICIADA**

Reconstruir seletivamente o que estiver no inventário e não for coberto de forma suficiente pelo upstream. Não copiar pastas ou commits inteiros sem revisão.

A sequência abaixo é a ordem de trabalho inicial. Dependências descobertas na Fase 0 podem refiná-la, mas não podem inverter as prioridades das Fases 1 e 2.

| Subetapa | Escopo | Critério de saída |
|---|---|---|
| 3.1 | Identidade da obra, ficha, múltiplas Sources, capítulos alternativos, lacunas, metadados, capas e progresso por variante | Obra, Source, capítulo e progresso permanecem coerentes em todos os fluxos. |
| 3.2 | Biblioteca: pastas, abas, filtros, pesquisa, ordenações, seleção múltipla, ações individuais/em lote, capas e cache | Todas as operações funcionam, persistem e sobrevivem a reinício. |
| 3.3 | Browse: Global Search, busca por Source, Tags AND/OR, Quick Add e Popular Right Now | Resultados, filtros, paginação, deduplicação, estado e retorno à sessão funcionam. |
| 3.4 | Home: Hero, pins, ambiência, destaques, Recent Activity, Heatmap, histórico e estatísticas | Os recursos integrados são comprovados; integrações parciais não são apresentadas como prontas. |
| 3.5 | Migração individual e em lote | Candidatos revisáveis, progresso retomável e transferência segura de leitura. |
| 3.6 | Leitor e novels: somente diferenciais ausentes no upstream, modos/presets, ajustes, zoom, seek, progresso, retomada e fontes locais | Testes por modo, variante, capítulo, página, retomada e janela redimensionada. |
| 3.7 | Downloads, arquivos locais, automações, tracking, Discord Rich Presence, FlareSolverr, Sync e diagnósticos | Cada serviço tem ciclo de vida, persistência, falha e recuperação testados. |
| 3.8 | Desempenho: cache, capas, carregamento, paginação, concorrência, memória e scroll | Métricas antes/depois e regressões verificadas em biblioteca sintética representativa. |

Cada subetapa da Fase 3 segue o mesmo ciclo de implementação e aceite descrito abaixo. Não iniciar a subetapa seguinte com falhas abertas.

### FASE 4 — Futuro opcional

**Estado: NÃO INICIADA**

Só começar depois de as fases essenciais estarem aceitas e estáveis. Cada ideia precisa de decisão explícita, escopo, avaliação de custo/benefício e critérios de teste próprios.

O backlog separado é mantido em FUTURE_FEATURES_BACKLOG.md. Itens de paridade identificados em auditorias, mas ainda não aprovados, devem permanecer como candidatos e não como compromisso de implementação.

## Ciclo obrigatório de cada etapa/subetapa

1. **Preparação:** ler este plano, inventário, matriz de aceite, handoff e log. Conferir branch e SHA reais.
2. **Especificação:** registrar comportamento esperado, arquivos afetados, APIs, dados, dependências e critérios de aceite.
3. **Implementação:** alterar somente o escopo aprovado; preservar recursos não relacionados.
4. **Testes locais:** executar testes unitários, de integração e verificações estáticas relevantes.
5. **CI:** executar e conferir os workflows no SHA exato; registrar links e resultados.
6. **Setup:** quando houver mudança executável, gerar somente instalador Setup Windows x64 .exe, com versão, manifesto e SHA-256.
7. **Validação Windows:** instalar em perfil isolado e testar cenários reais do recurso. Não usar AppData, banco ou biblioteca de produção.
8. **Correção:** se houver falha, marcar CORREÇÃO NECESSÁRIA, reproduzir, corrigir e repetir os testes. A etapa permanece ativa.
9. **Aceite:** registrar o resultado, evidências, SHA e limitações. Para validação que dependa do usuário, aguardar o teste e registrar o resultado informado.
10. **Avanço:** somente após CONCLUÍDA / ACEITA, abrir a próxima subetapa.

## Registro obrigatório por tarefa

Para cada ID de tarefa, registrar:
- ID e nome.
- Estado atual.
- Requisitos e comportamento esperado.
- Referências do inventário e da auditoria.
- Caminhos de código e símbolos envolvidos.
- Dependências.
- Branch e SHA inicial.
- Arquivos alterados.
- Testes planejados e executados, com resultado.
- Workflows/IDs e SHA efetivamente testado.
- Setup gerado, versão, link, tamanho e SHA-256.
- Cenários de teste Windows e resultado.
- Defeitos, correções, riscos e limitações.
- Critério de aceite e evidência.
- Próxima ação concreta.

## Regras de continuidade

- Este documento é a fonte de verdade da ordem e do estado das etapas.
- PROJECT_READINESS_MATRIX.md resume este plano; não pode estabelecer outra ordem.
- CURRENT_HANDOFF.md aponta a próxima ação concreta.
- EXECUTION_LOG.md registra cronologicamente decisões, alterações, comandos, testes e artefatos.
- CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md guarda a descrição e a evidência de cada funcionalidade.
- LOST_FEATURES_RECOVERY.md registra o que precisa ser comparado/recuperado, sem chamar algo de perdido antes da prova.
- FUTURE_FEATURES_BACKLOG.md guarda itens futuros e candidatos não aprovados.
- Se código e documento divergirem, não adivinhar: conferir o GitHub, determinar o estado real e corrigir o registro antes de continuar.
- Nunca avançar só porque houve commit, build ou CI verde.
- Nunca executar duas subetapas funcionais em paralelo.
- Os forks antigos e os dados reais permanecem intactos. Não alterar main/upstream nem criar novos repositórios sem autorização explícita.
- Distribuição de teste: somente Setup Windows x64 .exe.
