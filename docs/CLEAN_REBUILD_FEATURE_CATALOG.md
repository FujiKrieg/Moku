# Catálogo priorizado — reconstrução limpa Moku + Tsunagu

**Revisado:** 31/12/2026  
**Objetivo:** indicar a ordem de implementação e apontar para o inventário completo, item por item.

## 1. Ordem obrigatória

| Ordem | Frente | Resultado esperado |
|---|---|---|
| 0 | Reconhecimento da base oficial | Saber o que Moku 0.17.0/Tsunagu 0.10.0 já oferecem sem adaptações. |
| 1 | Idiomas e extensões | PT-BR, EN, ALL, identidade correta de Source/variante e os pequenos aprimoramentos restantes da tela Extensions. |
| 2 | Backup e Suwayomi | Importar integralmente a biblioteca do `.tachibk`, incluindo obras sem extensão/repositório disponível; preservar leitura, idioma/origem conhecidos e dados não resolvidos. |
| 3 | Funcionalidades próprias | Reconstruir Home, Popular, busca, Tags, Biblioteca, pastas, capas, capítulos, migração, leitor, novels, downloads e integrações. |
| 4 | Futuro | Tradução, upscale, preparação de capítulos, cache em disco e refinamentos opcionais. |

## 2. Inventário completo

O documento [CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) é a lista detalhada. Ele descreve o que está implementado no código antigo, o que está parcialmente conectado, o que deve ser comparado com o oficial e o que ainda é ideia.

O inventário cobre, entre outros:

- **Idiomas e Extensions:** preferência global ordenada, PT-BR/EN/ALL, catálogo de variantes, preferências por Source, credenciais, saúde, repositórios, instalação, atualização, remoção, sideload e acervos por extensão.
- **Backup:** importação Suwayomi `.tachibk`, obras sem origem instalada, pastas/categorias, capítulos, progresso, marcadores, página exata, histórico, rastreadores, `.mokubackup`, `.mokuext` e snapshots.
- **Pesquisa:** Global Search por trilhos, pesquisas recentes, cancelamento, restauração de sessão, filtros por Source, Tags AND/OR, busca por Source e Quick Add.
- **Popular Right Now:** participação independente das fontes, distribuição entre Sources, paginação progressiva, deduplicação, shuffle estável e restauração do snapshot/scroll.
- **Biblioteca:** Saved/Downloaded, pastas, filtros, status, rastreadores, 7 critérios de ordenação, grid/lista, abas reordenáveis/ocultáveis, ações individuais/em lote e atualização por pasta.
- **Home:** Hero de 4 slots, pins de obras, capa, ambiência baseada na capa, sinopse Markdown, gêneros clicáveis, prévia de capítulos, Recent Activity, heatmap diário/mensal, estatísticas e histórico detalhado.
- **Obras e capítulos:** ficha, fontes associadas, alternativas por variante, inventário, lacunas, marcadores e progresso.
- **Leitor:** modos de leitura, presets, ajustes de encaixe, zoom e suporte a novels.
- **Operação:** migração individual/em lote, downloads, arquivos locais, automação, tracking, Discord Rich Presence, Sync, FlareSolverr e diagnósticos.

## 3. Classificação de evidência

Cada item do inventário detalhado deve receber uma classificação:
- **Código antigo confirmado:** a implementação existe no fork antigo.
- **Integração parcial:** componente, helper ou configuração existe, mas o caminho visível completo não foi confirmado.
- **Nativo oficial:** já existe na base oficial e será mantido se funcionar.
- **Reconstruir/adaptar:** falta na base ou depende de identidade/idioma próprios.
- **Ideia futura:** não foi implementada no fork antigo.
- **Decisão pendente:** depende de escolha explícita do usuário.

Existência de arquivo não significa funcionalidade integrada. A comparação precisa seguir tela → estado → API → banco → persistência/restore.

## 4. Descobertas da auditoria que já alteram o inventário

1. **Horário no histórico diário/mensal:** o código antigo já formata e exibe HH:mm em cada capítulo, além da página final. Deve ser preservado e validado com dados reais de sessão.
2. **Home Highlights:** existem helper, configuração, limites e seleção de feeds/pins no código; porém o Hero visível atual usa uma composição própria de 4 slots e não aparenta consumir integralmente o builder/editor de Highlights. O inventário separa essas duas implementações para não afirmar uma integração ainda não provada.
3. **Popular:** o código atual implementa shuffle com ordem persistente para novos resultados; a ação explícita de reverter a ordem está presente na navegação por Source. O inventário não atribui ao Popular uma ação de revert que não foi confirmada.
4. **Suwayomi `.tachibk`:** o importador antigo já preserva obras com Source indisponível. O formato, entretanto, não inclui packageName/chave do repositório por obra, e o importador antigo não aplica todos os campos de página/histórico existentes no protobuf.

## 5. Regra para o reconhecimento do upstream

A checagem da base limpa serve apenas para identificar o que pode ser mantido nativamente e o que precisa ser reconstruído. Não deve se transformar em uma fila de correções herdada dos forks antigos.

Nenhum recurso será descartado apenas porque o código antigo está parcialmente integrado; ele permanece registrado até que sua utilidade e seu caminho técnico sejam avaliados.
