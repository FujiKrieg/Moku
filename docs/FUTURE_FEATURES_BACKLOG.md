# Backlog futuro — Moku + Tsunagu

Estar listado não significa autorização para implementar na etapa atual.

## Aprovado pelo usuário no upstream 0.17; ainda pendente de integração
| Recurso | Escopo | Etapa |
|---|---|---|
| Progresso por obra/capítulo | Indicadores separados no detalhe | Página da obra |
| Versões alternativas | Agrupar, mostrar quantidade e expandir para escolher | Página da obra |
| Extensions/Sources | Carregar rapidamente mesmo com obras salvas | Extensions |
| Configuração individual | Engrenagem junto a cada extensão | Extensions |
| Filtros de idioma | Navegar por Source sem misturar variantes | Extensions/idioma |
| Biblioteca/capas | Fluidez e reaproveitamento de capa cacheada no detalhe | Biblioteca |
| PT-BR/EN/ALL | Identidade correta da variante em todo o fluxo | Idioma/proveniência |

## Arquitetura a retomar na frente de Sources
- Coexistência de repositórios sem colisão por packageName/sourceId.
- Proveniência persistente mesmo após remover/arquivar extensão ou repositório.
- Preferências e ações endereçadas pela identidade composta.
- Sync/backup compatíveis, sem inferir origem quando não houver prova.

Ver docs/adr/0001-repository-scoped-extension-identity.md e o plano de portabilidade. Não iniciar migration ou mudança ampla de schema sem passar os gates do ADR.

## Ideias antigas para avaliar depois — não priorizadas
- Avaliar rapidez/barra de progresso na prévia flutuante, mantendo-a como está até decisão.
- Inventariar ações do menu de contexto do botão direito e perguntar quais interessam.
- Avaliar scroll horizontal/lateral na Biblioteca caso o upstream não traga o comportamento desejado.
- Criar benchmarks reprodutíveis de Biblioteca, capas, ficha, capítulos e primeira página do leitor.
- Upscayl/upscale, preparação em background e tradução/redesenho integrados aparecem em roadmaps antigos; exigem nova priorização antes de virarem compromisso.

Primeiro concluir substituições aprovadas; depois recuperar perdas comprovadas; só então priorizar ideias. Não imitar o upstream nas funções do fork que o usuário explicitamente quer preservar.
