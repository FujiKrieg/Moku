# Contexto permanente — Moku + Tsunagu

## Estrutura
- **Moku:** aplicativo desktop, interface e integração Windows/Tauri.
- **Tsunagu:** backend, persistência, API/GraphQL e execução/sandbox de extensões.
- Dois repositórios de código; uma única documentação compartilhada, mantida no Moku.

## Objetivo de qualidade
Entregar experiência desktop rápida, responsiva, estável e visualmente consistente, sem sacrificar funções aprovadas. Não declarar desempenho melhor sem medir. Comparar operações equivalentes em cache frio/quente, registrar latência e observar CPU, memória, disco e rede quando necessário. Evitar polling e preloads ilimitados que prejudiquem a interação.

## Integração upstream
O upstream é referência de implementação e comportamento, não ordem para substituir todas as telas. Para cada área, classificar: copiar do upstream; preservar do fork; não copiar; avaliar depois.

Quando APIs/modelos divergirem, preferir adapter pequeno e isolado. Não mudar identidade ou proveniência das obras para fazer cópia literal funcionar. Se a compatibilidade exigir redesenho arquitetural amplo, parar e documentar o bloqueio para decisão.

## Identidade e idiomas
O fork usa identidade de extensão/fonte própria, incluindo IDs compostos como extensionId@SourceID; o upstream usa convenções diferentes, como package#sourceId. Não misturar nem substituir silenciosamente os modelos.

Contrato:
- **PT-BR:** localizar, exibir, salvar e abrir apenas a variante PT-BR.
- **EN:** localizar, exibir, salvar e abrir a variante EN explicitamente.
- **ALL:** abranger as variantes habilitadas; não é sinônimo de EN nem pode esconder a escolha explícita de inglês.
- Uma obra salva em PT-BR não deve parecer salva em EN, e vice-versa. Entradas independentes PT-BR, EN e ALL podem coexistir.
- Preservar IDs e proveniência em busca, ficha, Biblioteca, capítulos, leitor, progresso, retomada e Sync.

## Preservação
Preservar obras, capítulos, IDs, fontes, variantes, capas, pastas, progresso, histórico, bookmarks, downloads, backups, preferências e Sync. Dados reais do usuário não são laboratório. Proveniência sem prova permanece desconhecida; nunca inferir origem por título, nome da extensão ou Source ID isolado.

## Processo
Verificar GitHub antes de agir; separar fatos, hipóteses e decisões; executar uma etapa por vez; registrar arquivos, comandos, SHAs, testes, falhas e artefatos. Testes automatizados, build e teste visual/funcional são gates distintos.

Entregáveis de teste: somente Setup Windows x64 (.exe). Não tocar em main/upstream, instalações normais, bancos ou backups originais sem autorização.
