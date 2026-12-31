# Índice geral de documentação — Moku + Tsunagu

**Índice canônico:** este arquivo cataloga os documentos Markdown dos dois forks próprios e explica para que cada um serve. Consulte-o quando não souber o nome de um documento ou precisar encontrar o registro correto antes de iniciar uma tarefa.

**Escopo auditado:** branch work/windows-desktop dos repositórios mYagoSec/Moku e mYagoSec/Tsunagu. A lista abaixo foi conferida na árvore GitHub durante a criação deste índice. Atualize este arquivo sempre que um Markdown for criado, renomeado ou removido em qualquer um dos dois repositórios.

**Prompts reutilizáveis:** [docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md](docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md).  
**Repositórios:** [Moku](https://github.com/mYagoSec/Moku/tree/work/windows-desktop) · [Tsunagu](https://github.com/mYagoSec/Tsunagu/tree/work/windows-desktop).

---

## Como escolher o documento certo

| Necessidade | Comece por | Para quê |
|---|---|---|
| Retomar o trabalho em uma nova conversa | CURRENT_HANDOFF.md | Estado resumido e decisões/próximos passos registrados no último handoff. Confirme tudo no GitHub: é um snapshot, não uma fonte atemporal. |
| Entender o projeto e suas regras permanentes | PROJECT_CONTEXT.md | Arquitetura, objetivos, limites de trabalho, requisitos e decisões acumuladas. A cópia de Moku e Tsunagu deve ser idêntica. |
| Encontrar todos os documentos | DOCUMENTATION_INDEX.md | Este índice. Use-o para localizar o arquivo adequado e entender sua finalidade. |
| Iniciar uma nova conversa de continuidade | docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md | Prompt mestre amplo; as prioridades concretas devem vir das documentações vivas e da inspeção dos repositórios. |
| Consultar o histórico de execução e decisões | docs/EXECUTION_LOG.md | Registro cronológico append-only de investigações relevantes, comandos, alterações, decisões do usuário, testes, falhas, commits e artefatos; as cópias dos dois forks devem ser idênticas. |
| Conferir a integração do upstream 0.17/0.10 | docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md | Branches experimentais, adaptações, SHAs, CI e itens que ainda não foram portados ou validados. Para o feedback de aceitação manual do usuário, veja docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md. |
| Recuperar os achados do histórico enviado | docs/CHAT_HISTORY_REVIEW_2026-12-30.md | Revisão do conteúdo enviado pelo usuário; registra também que os dois arquivos eram exportações da mesma conversa. |
| Conferir a versão do Setup e impedir números repetidos | docs/BUILD_VERSIONING_POLICY.md | Regra obrigatória para versão visível no aplicativo, nome do instalador, manifesto, SHA-256 e histórico de cada build entregue. |
| Continuar primeiro as extensões e leitura | docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md — Prompt 1 | Prompt atemporal para nova conversa com prioridade em extensões, identidade, idiomas, backup e fluxo de leitura. |
| Retomar recursos adiados depois da fundação | docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md — Prompt 2 | Prompt para inventariar recursos próprios aprovados e recuperar paridade funcional com Suwayomi. |
| Entender identidade de extensões entre repositórios | docs/adr/0001-repository-scoped-extension-identity.md | Decisões arquiteturais, IDs estáveis, runtime, sandbox, Sync, backup e gates de migration. Compare as duas cópias, pois seu status pode divergir. |
| Auditar profundamente o Suwayomi (somente leitura) | [docs/audits/1 SUWAYOMI_FULL_ARCHITECTURE_AUDIT.md](docs/audits/1%20SUWAYOMI_FULL_ARCHITECTURE_AUDIT.md) | Modelo real de repositórios, extensões, IDs, idiomas, fontes, obras, capas, capítulos, páginas, backup, migração, APIs e testes. Snapshot dos commits analisados em 28/12/2026. |
| Auditar a arquitetura implementada no Moku + Tsunagu | [docs/audits/2 MOKU_TSUNAGU_FULL_ARCHITECTURE_AUDIT.md](docs/audits/2%20MOKU_TSUNAGU_FULL_ARCHITECTURE_AUDIT.md) | Auditoria de código, dados, identidade, variantes, runtime, leitura, backup, Sync, recursos, desempenho, testes e defeitos reproduzidos/confirmados. Somente leitura; snapshot de 28/12/2026. |
| Comparar Suwayomi com Moku + Tsunagu e consultar a ordem recomendada | [docs/audits/3 SUWAYOMI_MOKU_TSUNAGU_CORRELATION.md](docs/audits/3%20SUWAYOMI_MOKU_TSUNAGU_CORRELATION.md) | Correlação dos dois relatórios, bloqueios de leitura, matriz de paridade, riscos de integridade, testes de aceitação e sequência P0–P3. Recomendações não autorizam implementação. |
| Ver o que falta e os critérios por área | PROJECT_READINESS_MATRIX.md | Matriz de implementação, validação, prioridades e critérios de saída. Seus snapshots históricos precisam ser revalidados. |
| Consultar feedback detalhado do usuário | USER_FEEDBACK_AND_REMEDIATION_PLAN.md | Plano ativo de feedback, problemas observados, causas investigadas, requisitos e critérios de aceite. A versão no Moku é mais extensa que a cópia no Tsunagu; use Moku como referência de feedback. |
| Consultar problemas/decisões anteriores já arquivados | USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md | Histórico de feedback anterior preservado, sem substituir o plano ativo. Existe no Moku. |
| Recuperar histórico técnico anterior | PROJECT_CONTEXT_ARCHIVE_2026-12-20.md | Contexto técnico histórico anterior à separação do contexto ativo; útil para rastrear decisões antigas. |
| Entender um diagnóstico de sessão de teste | MOKU_TEST_DIAGNOSTICS_2026-12-21.md | Análise de JSON de desempenho e Backend Log, evidências, hipóteses e continuação técnica. Cópia idêntica nos dois repositórios. |
| Entender funcionalidades e configurar o backend | README.md do Tsunagu | Componentes do backend, WebUI, autenticação, backup, Sync e acknowledgements. |
| Entender o aplicativo e desenvolvimento frontend | README.md do Moku | Descrição do Moku, funcionalidades, instalação, dependências e desenvolvimento. |
| Preparar ou validar traduções da interface | docs/TRANSLATING.md | Processo de tradução da UI do Moku. Não confundir traduções da interface com idiomas das fontes/extensões. |
| Entender as licenças e componentes de terceiros | NOTICE.md do Tsunagu | Origem, licenças e avisos do ecossistema Mihon/Tachiyomi, Aniyomi e referências arquiteturais. |
| Contribuir com mudanças no frontend | CONTRIBUTING.md do Moku | Regras de contribuição, testes, strings, código e commits. |

---

## Documentos do repositório Moku

Repositório: https://github.com/mYagoSec/Moku/tree/work/windows-desktop

| Caminho | Finalidade |
|---|---|
| [CONTRIBUTING.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/CONTRIBUTING.md) | Regras de contribuição para o frontend: setup, PRs, correções, strings, overlays, testes e convenção de commits. |
| [CURRENT_HANDOFF.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/CURRENT_HANDOFF.md) | Resumo de retomada do projeto Moku + Tsunagu, incluindo os dados mais recentes registrados, limites e etapas seguintes. É temporal e deve ser atualizado nos marcos. |
| [MOKU_TEST_DIAGNOSTICS_2026-12-21.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/MOKU_TEST_DIAGNOSTICS_2026-12-21.md) | Auditoria de um JSON de desempenho e Backend Log do Moku Test, incluindo latências, erros, hipóteses do leitor, capas, SQLite e ações posteriores. |
| [docs/MOKU_TEST_DIAGNOSTICS_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/MOKU_TEST_DIAGNOSTICS_2026-12-30.md) | Diagnóstico atual de JSON/Backend Log, sintomas relatados, erros observados e requisitos de telemetria para leitor/Biblioteca. |
| [docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md) | Plano para portabilidade de repositórios/extensões, variantes multilíngues e migração segura. |
| [PROJECT_CONTEXT.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/PROJECT_CONTEXT.md) | Contexto técnico ativo e cumulativo do projeto: objetivos, arquitetura, regras permanentes, funcionalidades, regressões e evidências. Deve ser byte a byte idêntico à cópia do Tsunagu. |
| [PROJECT_CONTEXT_ARCHIVE_2026-12-20.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/PROJECT_CONTEXT_ARCHIVE_2026-12-20.md) | Arquivo histórico do contexto anterior, com decisões, requisitos e etapas antigas preservadas. Não é a fonte primária do estado atual. |
| [PROJECT_READINESS_MATRIX.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/PROJECT_READINESS_MATRIX.md) | Matriz por área que separa implementação, testes, validação integrada, prioridades, gates arquiteturais e critérios de saída. O snapshot registrado pode estar desatualizado. |
| [README.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/README.md) | Introdução ao aplicativo desktop Moku, lista de funcionalidades, instalação e instruções de desenvolvimento. |
| [USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md) | Arquivo de feedbacks antigos e planos anteriores. Preserva histórico que deixou de ficar no plano ativo. |
| [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/USER_FEEDBACK_AND_REMEDIATION_PLAN.md) | Plano ativo e detalhado de feedback e correções do usuário. Inclui problemas observados, causas confirmadas/hipóteses, requisitos, implementação, validação e critérios de aceite. |
| [docs/TRANSLATING.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/TRANSLATING.md) | Instruções para traduzir a interface do Moku (arquivos i18n, pluralização, uso de strings e validação). Não define a lógica de idioma das fontes. |
| [docs/adr/0001-repository-scoped-extension-identity.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/adr/0001-repository-scoped-extension-identity.md) | ADR da identidade isolada por repositório: repository_key, identidade de extensão e runtime, fontes de obras, sandbox, Sync, backup, migrations e gates. É a cópia com status mais atualizado entre as duas no snapshot auditado; compare com a versão Tsunagu antes de qualquer mudança. |
| [docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md) | Prompts reutilizáveis para continuidade de extensões/leitura e retomada de melhorias; registra também o plano futuro dos três prompts de auditoria profunda do Cloud. |
| [docs/BUILD_VERSIONING_POLICY.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/BUILD_VERSIONING_POLICY.md) | Regra obrigatória para numerar cada Setup de forma exclusiva e sincronizar a versão do programa, metadados do Windows, nome do arquivo e manifesto. Mantém o histórico dos instaladores entregues. |
| [docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md) | Prompt mestre para novas conversas; define consulta obrigatória às fontes, documentação de todas as etapas relevantes e registro de decisões do usuário. |
| [docs/EXECUTION_LOG.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/EXECUTION_LOG.md) | Registro cronológico append-only de investigações, comandos, arquivos alterados, decisões, testes, falhas, SHAs, workflows e artefatos; não substitui os documentos especializados. |
| [docs/CHAT_HISTORY_REVIEW_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/CHAT_HISTORY_REVIEW_2026-12-30.md) | Revisão do histórico enviado, requisitos e sintomas anteriores; registra que os dois arquivos enviados eram cópias da mesma conversa. |
| [docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md) | Registro da integração seletiva do Moku 0.17/Tsunagu 0.10 em branches experimentais, com mudanças, SHAs, CI e pendências. |
| [docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md) | Feedback de teste manual do usuário na versão original 0.17: idiomas, Biblioteca independente por variante, versões de capítulos, capas, Popular, progresso, itens não aprovados e critérios de aceite. |
| [docs/audits/1 SUWAYOMI_FULL_ARCHITECTURE_AUDIT.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/audits/1%20SUWAYOMI_FULL_ARCHITECTURE_AUDIT.md) | Auditoria somente de leitura do Suwayomi-Server e WebUI: identidade, repositórios, extensões, fontes, idiomas, obras, capítulos, páginas, capas, backup, migração, APIs e cobertura de testes. |
| [docs/audits/2 MOKU_TSUNAGU_FULL_ARCHITECTURE_AUDIT.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/audits/2%20MOKU_TSUNAGU_FULL_ARCHITECTURE_AUDIT.md) | Auditoria somente de leitura do código publicado do Moku e Tsunagu, incluindo arquitetura, identidade, variantes, sandbox, leitura, backup, Sync, recursos, desempenho e testes; registra também experimentos isolados. |
| [docs/audits/3 SUWAYOMI_MOKU_TSUNAGU_CORRELATION.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/audits/3%20SUWAYOMI_MOKU_TSUNAGU_CORRELATION.md) | Comparação técnica entre Suwayomi e os forks: equivalências, regressões, bloqueios de leitura, riscos, matriz de paridade, plano de testes e sequência de implementação recomendada. |
| [conversa 1.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/conversa%201.md) | Primeira cópia exportada do histórico enviado pelo usuário; contém a conversa que foi revisada. |
| [conversa 2.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/conversa%202.md) | Segunda cópia exportada; conferida como duplicata integral da conversa 1, exceto o horário de exportação. |
| [docs/READER_NAVIGATION_REGRESSION_2026-12-30.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/READER_NAVIGATION_REGRESSION_2026-12-30.md) | Requisitos, hipóteses e telemetria para o retorno inesperado de páginas no Long Strip; a causa permanece em investigação. |
| [docs/READER_RELIABILITY_CONTINUITY_2026-12-29.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/docs/READER_RELIABILITY_CONTINUITY_2026-12-29.md) | Continuidade da referência Moku Test #28, feedback manual, problemas de leitura, auditorias e critérios de aceite. |
| [DOCUMENTATION_INDEX.md](https://github.com/mYagoSec/Moku/blob/work/windows-desktop/DOCUMENTATION_INDEX.md) | Este catálogo geral dos Markdown presentes nos dois repositórios e regra para mantê-lo atualizado. |

**Total de documentos Markdown na branch Moku work/windows-desktop: 28 arquivos.**

---

## Documentos do repositório Tsunagu

Repositório: https://github.com/mYagoSec/Tsunagu/tree/work/windows-desktop

| Caminho | Finalidade |
|---|---|
| [CURRENT_HANDOFF.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/CURRENT_HANDOFF.md) | Cópia do resumo de retomada compartilhado entre Moku e Tsunagu. É um snapshot temporal. |
| [docs/EXECUTION_LOG.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/EXECUTION_LOG.md) | Cópia byte a byte do registro cronológico de execução; preserva investigações, comandos, decisões, testes, falhas, SHAs e artefatos. |
| [MOKU_TEST_DIAGNOSTICS_2026-12-21.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/MOKU_TEST_DIAGNOSTICS_2026-12-21.md) | Cópia do diagnóstico de desempenho e Backend Log, compartilhada entre os forks. |
| [docs/MOKU_TEST_DIAGNOSTICS_2026-12-30.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/MOKU_TEST_DIAGNOSTICS_2026-12-30.md) | Cópia do diagnóstico atual de JSON/Backend Log e requisitos de telemetria. |
| [docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md) | Cópia do plano de portabilidade e correção de identidade de variantes. |
| [NOTICE.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/NOTICE.md) | Avisos de terceiros, origens e licenças de componentes/adaptações do ecossistema de extensões. |
| [PROJECT_CONTEXT.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/PROJECT_CONTEXT.md) | Cópia do contexto técnico ativo compartilhado. Deve permanecer byte a byte idêntica à versão no Moku. |
| [PROJECT_CONTEXT_ARCHIVE_2026-12-20.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/PROJECT_CONTEXT_ARCHIVE_2026-12-20.md) | Arquivo histórico do contexto anterior, preservado no fork do backend. |
| [PROJECT_READINESS_MATRIX.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/PROJECT_READINESS_MATRIX.md) | Cópia da matriz de prontidão e gates. Revalidar snapshots e manter a informação coerente com o Moku. |
| [README.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/README.md) | Apresentação do backend, seus componentes, WebUI, autenticação, backup, Moku Sync e referências/licenças. |
| [USER_FEEDBACK_AND_REMEDIATION_PLAN.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/USER_FEEDBACK_AND_REMEDIATION_PLAN.md) | Cópia compacta do plano de feedback focado sobretudo em pesquisa, filtros, idioma, fontes e comportamento do frontend. Para histórico e feedback completo, consulte a versão mais extensa do Moku. |
| [docs/adr/0001-repository-scoped-extension-identity.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/adr/0001-repository-scoped-extension-identity.md) | ADR de identidade por repositório no lado backend/sandbox. No snapshot auditado, o texto diverge da cópia do Moku em status e detalhe; compare as duas antes de implementar ou alterar migration. |
| [docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md) | Cópia idêntica do registro de integração seletiva do Moku 0.17/Tsunagu 0.10 em branches experimentais. |
| [docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md](https://github.com/mYagoSec/Tsunagu/blob/work/windows-desktop/docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md) | Cópia idêntica do feedback de aceitação manual do usuário sobre o Moku upstream 0.17 e dos critérios para integração seletiva. |

**Total de documentos Markdown na branch Tsunagu work/windows-desktop: 15 arquivos.**

---

## Relações importantes entre documentos

- CURRENT_HANDOFF.md é o ponto de entrada rápido para o bloco ativo, impedimentos e próximos passos; não é um diário exaustivo. Verifique SHA, branches e CI.
- docs/EXECUTION_LOG.md é o histórico cronológico append-only das atividades e decisões relevantes. Não substitui handoff, contexto, plano de feedback, matriz ou ADR.
- PROJECT_CONTEXT.md é o registro técnico ativo compartilhado. As duas cópias devem ser idênticas byte a byte.
- PROJECT_CONTEXT_ARCHIVE_2026-12-20.md guarda contexto histórico; não substituir o ativo por ele.
- USER_FEEDBACK_AND_REMEDIATION_PLAN.md descreve feedback e correções; a versão Moku contém mais detalhes que a cópia Tsunagu.
- PROJECT_READINESS_MATRIX.md é uma matriz de estado, não substitui a prova no código e nos testes.
- ADR-0001 é uma decisão arquitetural importante, mas as cópias Moku/Tsunagu tinham divergências no snapshot. Não assuma que status ou lista de tarefas são iguais.
- README dos dois projetos descreve responsabilidades diferentes. Moku é o aplicativo/UX; Tsunagu sustenta backend, dados, APIs, extensões e execução JVM.
- docs/BUILD_VERSIONING_POLICY.md é a autoridade para qualquer Setup Windows entregue. Não reutilizar números de versão; rollback de código exige versão nova se gerar um novo instalador.
- docs/MASTER_CONTINUITY_PROMPT_MOKU_TSUNAGU.md é o prompt geral recomendado para novas conversas; os detalhes e prioridades devem ser mantidos no handoff, no contexto, na matriz e nos planos, não duplicados em prompts temporários.
- docs/UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md registra apenas o experimento. As branches estáveis não recebem essas alterações automaticamente.
- docs/TRANSLATING.md trata da tradução da interface do Moku. A seleção de idioma das fontes/extensões é outra funcionalidade e deve ser estudada nos documentos de extensão e no código.

---

## Regra permanente de atualização do índice

Sempre que um Markdown for criado, renomeado ou removido em Moku ou Tsunagu:

1. Atualize este DOCUMENTATION_INDEX.md na mesma etapa documental.
2. Inclua o caminho exato, link GitHub, repositório e uma descrição curta da finalidade.
3. Atualize os totais de arquivos por repositório.
4. Revise a seção “Como escolher o documento certo” se o novo arquivo mudar onde uma tarefa deve começar.
5. Não remova documentos arquivados apenas porque deixaram de ser a fonte ativa.
6. Se houver duas cópias de um documento, registre ambas e diga se precisam ser idênticas ou se possuem funções diferentes.
7. Se um documento for apenas histórico ou snapshot temporal, indique isso claramente.
8. Mantenha docs/EXECUTION_LOG.md idêntico nos dois forks; registre ali cada atividade relevante e decisão, sem incluir segredos. Use o handoff para o estado atual, evitando manter um ACTIVE_WORK/TODO_NOW duplicado.

Este índice é canônico no repositório Moku. Os documentos do Tsunagu são referenciados aqui para que o usuário tenha um catálogo único dos dois projetos. Não criar uma segunda versão concorrente do índice sem decisão explícita.

**Verificação registrada na criação:** árvore GitHub recursiva de work/windows-desktop em ambos os forks; nenhuma alteração funcional foi feita por esta documentação.


## Atualização de continuidade — confiabilidade da leitura (29/12/2026)

- [docs/READER_RELIABILITY_CONTINUITY_2026-12-29.md](docs/READER_RELIABILITY_CONTINUITY_2026-12-29.md): handoff detalhado da build Moku Test #28, feedback manual de 29/12, bugs de leitura, achados P0/P1 das auditorias, guardrails e critérios de aceite.
- [docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md — Prompt 6](docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md): prompt de continuidade para corrigir regressões de leitura sem adicionar funcionalidades; exige leitura integral das três auditorias em `docs/audits/`.


## Correção de prioridade — continuidade extension-first (29/12/2026)

- O Prompt 7 em docs/CONTINUITY_PROMPTS_MOKU_TSUNAGU.md é a instrução ativa: fundação de repositórios, extensões, identidade composta e variantes antes de bugs independentes do leitor.
- O Prompt 6 permanece como tarefa futura de confiabilidade do leitor; não é a prioridade atual.
- docs/READER_RELIABILITY_CONTINUITY_2026-12-29.md mantém os bugs de leitor como backlog documentado, sem alterar a ordem ativa definida pelo usuário.


## Retificação da prioridade após teste do Moku Test 0.17.1 (31/12/2026)

A decisão do usuário em 31/12/2026 substitui a prioridade extension-first registrada em 29/12:
1. fechar primeiro a integração/correção do leitor Moku upstream 0.17, especialmente rollback/repetição no Long Strip e responsividade da barra inferior em janela não maximizada;
2. somente depois do aceite funcional do leitor no Windows, iniciar os itens de extensões registrados em `docs/UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md`;
3. não fazer merge amplo do upstream ou da PR #2 sem aprovação. Pesquisa Global permanece fora do escopo aprovado.

Estado atual e evidências: consulte `CURRENT_HANDOFF.md`, `PROJECT_READINESS_MATRIX.md`, `USER_FEEDBACK_AND_REMEDIATION_PLAN.md`, `docs/READER_NAVIGATION_REGRESSION_2026-12-30.md` e `docs/EXECUTION_LOG.md`. O commit de correção inicial do leitor é `7932af56fbad07a370e79477aaa4c6a40bc74ce7`; CI e aceite manual seguem gates independentes.

Nenhum Markdown foi criado, renomeado ou removido nesta atualização; os totais do catálogo permanecem 28 arquivos no Moku e 15 no Tsunagu. Este DOCUMENTATION_INDEX.md continua sendo o índice canônico único; não criar índice concorrente no Tsunagu.
